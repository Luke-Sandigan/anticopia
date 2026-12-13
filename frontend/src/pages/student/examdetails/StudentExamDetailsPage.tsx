import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Page, Resource, type Exam } from '../../../lib/assessment'

function ExamCard({ exam }: { exam: Exam }) {
  const [now, setNow] = useState(Date.now)
  const start = exam.availableFrom ? Date.parse(exam.availableFrom) : -Infinity
  const end = exam.availableUntil ? Date.parse(exam.availableUntil) : Infinity
  useEffect(() => {
    const next = now < start ? start : end
    if (!Number.isFinite(next) || next <= now) return
    const timer = setTimeout(() => setNow(Date.now()), Math.min(next - Date.now(), 2147483647))
    return () => clearTimeout(timer)
  }, [now, start, end])
  const open = now >= start && now < end
  const finished = exam.attemptStatus && exam.attemptStatus !== 'in_progress'
  return <section className="dashboard-panel">
    <div className="record-row"><h2>{exam.title}</h2><span className="badge">{exam.classCode} · {exam.duration} min</span></div>
    {exam.availableFrom && <p>Opens <strong>{new Date(start).toLocaleString()}</strong></p>}
    {exam.availableUntil && <p>Closes {new Date(end).toLocaleString()}</p>}
    <p>{exam.instructions}</p>
    {exam.maxViolations && <p>Attempt ends after {exam.maxViolations} violations.</p>}
    {exam.attemptStatus === 'terminated' ? <strong>Attempt terminated</strong> :
      finished ? <Link to="/student/exam-history">Submitted · View history</Link> :
      open ? <Link className="start-exam" to={'/student/exam-taking?examId=' + encodeURIComponent(exam.id)}>
        {exam.attemptStatus ? 'Resume exam' : 'Start exam'} →</Link> :
      <button disabled>{now < start ? 'Not open yet' : 'Exam closed'}</button>}
  </section>
}

export function StudentExamDetailsPage() {
  return <Page student title="Exams">
    <Resource<{ exams: Exam[] }> skeleton="cards" path="/exams">{({ exams }) =>
      exams.length ? exams.map(exam => <ExamCard key={exam.id} exam={exam} />) : <p>No published exams.</p>}
    </Resource>
  </Page>
}
