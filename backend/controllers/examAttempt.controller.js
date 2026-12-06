import { accessExam, examStatus } from '../services/exam.service.js'
import { fail } from '../services/class.service.js'
import { Submission } from '../models/submission.model.js'
import { Flag } from '../models/flag.model.js'

async function context(request) {
  const { user, params } = request
  if (user.role !== 'student') fail(403, 'Student access required')
  const { item: exam, classItem } = await accessExam(params.examId, user)
  if (classItem.status === 'archived' || examStatus(exam) !== 'ongoing') fail(409, 'Exam is closed')
  return { exam, filter: { examId: exam.examId, studentId: user.studentId } }
}

function deadline(exam, attempt) {
  return new Date(Math.min(exam.endsAt?.getTime() ?? Infinity, attempt.createdAt.getTime() + (exam.duration ?? 90) * 60000))
}

export async function start(request, response) {
  const { exam, filter } = await context(request)
  let attempt = await Submission.findOne(filter)
  if (!attempt) {
    try {
      attempt = await Submission.create(filter)
    } catch (error) {
      if (error.code !== 11000) throw error
      attempt = await Submission.findOne(filter)
    }
  }
  if (attempt.status !== 'in_progress') fail(409, 'Already submitted')
  const expiresAt = deadline(exam, attempt)
  if (expiresAt <= new Date()) fail(409, 'Time expired')
  response.set('Cache-Control', 'no-store').json({
    title: exam.name, expiresAt, detectTabSwitches: exam.detectTabSwitches ?? true,
    questions: exam.questions.map(({ id, question, type, choices, points }) => ({ id, question, type, choices, points })),
    answers: Object.fromEntries(attempt.answers.map(answer => [answer.questionId, answer.response])),
  })
}

export async function save(request, response) {
  const { exam, filter } = await context(request)
  const attempt = await Submission.findOne(filter)
  if (!attempt || attempt.status !== 'in_progress') fail(409, 'No active attempt')
  if (deadline(exam, attempt) <= new Date()) fail(409, 'Time expired')
  const answers = request.body?.answers
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) fail(400, 'Invalid answers')
  attempt.answers = exam.questions.map(question => {
    const value = Object.hasOwn(answers, question.id) ? answers[question.id] : ''
    if (typeof value !== 'string' || value.length > 10000) fail(400, 'Invalid answer')
    return { questionId: question.id, response: value }
  })
  attempt.$where = { status: 'in_progress' }
  if (request.method === 'POST') attempt.status = 'submitted'
  await attempt.save()
  response.json({ id: attempt.submissionId, status: attempt.status })
}

export async function recordEvent(request, response) {
  const { exam, filter } = await context(request)
  const type = request.body?.type
  if (!['tab_switch', 'copied_text', 'pasted_text'].includes(type)) fail(400, 'Invalid event')
  const attempt = await Submission.findOne({ ...filter, status: 'in_progress' })
  if (!attempt || deadline(exam, attempt) <= new Date()) fail(409, 'No active attempt')
  if (type !== 'tab_switch' || exam.detectTabSwitches !== false) await Flag.create({ ...filter, type })
  response.status(204).end()
}
