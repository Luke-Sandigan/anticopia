import { useState } from 'react'
import { Action, Page, Resource } from '../../../lib/assessment'

import { QuestionBrowser, type Question } from '../../../components/teacher/QuestionBrowser'
import { authenticatedRequest } from '../../../lib/authApi'
import type { Exam } from '../../../lib/assessment'

function Editor({ item, refresh }: { item?: Question; refresh: () => void }) {
  const [type, setType] = useState(item?.type ?? 'multiple_choice')
  return <Action<{ question: Question }> afterSave={async (result, fields) => {
    const examId = fields.get('exam')
    if (!examId) return
    try {
      await authenticatedRequest('/exams/' + encodeURIComponent(String(examId)) + '/questions', {
        method: 'POST', body: JSON.stringify({ questionIds: [result.question.id] }),
      })
    } catch {
      refresh()
      throw new Error('Saved to the bank. Could not attach to this draft. Add it from Exams.')
    }
  }} path={item ? '/questions/' + item.id : '/questions'} method={item ? 'PATCH' : 'POST'}
    label={item ? 'Save changes' : 'Add question'} done={refresh}
    body={fields => ({
      type, topic: fields.get('topic'), text: fields.get('text'), points: Number(fields.get('points')),
      options: type === 'multiple_choice' ? String(fields.get('options')).split('\n').map(value => value.trim()).filter(Boolean) : [],
      correctAnswer: fields.get('answer') ?? undefined,
    })}>
    {!item && <Resource<{ exams: Exam[] }> skeleton="field" path="/exams?status=draft">{({ exams }) =>
      <label>Add to exam<select name="exam"><option value="">Bank only</option>
        {exams.map(exam => <option key={exam.id} value={exam.id}>{exam.title} · {exam.classCode}</option>)}
      </select></label>}
    </Resource>}
    <input name="topic"  placeholder="Topic" defaultValue={item?.topic} />
    <textarea name="text" required placeholder="Question" defaultValue={item?.text} />
    <select aria-label="Question type" value={type} onChange={event => setType(event.target.value)}>
      <option value="multiple_choice">Multiple choice</option><option value="true_false">True / false</option><option value="essay">Essay</option>
    </select>
    {type === 'multiple_choice' && <><textarea name="options" required placeholder="One choice per line" defaultValue={item?.options.join('\n')} />
      <input required name="answer" placeholder="Correct choice" defaultValue={item?.correctAnswer} /></>}
    {type === 'true_false' && <select name="answer" defaultValue={item?.correctAnswer}><option>True</option><option>False</option></select>}
    <label>Points <input type="number" name="points" min="0.01" step="any" required defaultValue={item?.points ?? 1} /></label>
  </Action>
}

export function TeacherQuestionBankPage() {
  const [revision, setRevision] = useState(0)
  function refresh() { setRevision(value => value + 1) }
  return <Page title="Question bank">
    <section className="dashboard-panel"><h2>Create a question</h2><Editor refresh={refresh} /></section>
    <section className="dashboard-panel"><h2>Saved questions</h2>
      <QuestionBrowser key={revision}>{item => <>
        <strong>{item.text}</strong>
        {item.options.map(option => <p key={option}>{option}</p>)}
        <details><summary>Edit question</summary><Editor item={item} refresh={refresh} /></details>
        <div className="danger"><Action label="Delete question" method="DELETE" path={'/questions/' + item.id} done={refresh} confirm /></div>
      </>}</QuestionBrowser>
    </section>
  </Page>
}
