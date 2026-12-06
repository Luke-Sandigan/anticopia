import { Link } from 'react-router-dom'
import { Page, Resource, type Exam } from '../../../lib/assessment'

export function StudentExamDetailsPage() {
  return <Page student title="Exams">
    <Resource<{ exams: Exam[] }> path="/exams">{({ exams }) => <>
      {!exams.length && <p>No published exams.</p>}
      {exams.map(exam => <section className="dashboard-panel" key={exam.id}>
        <h2>{exam.title} · {exam.classCode}</h2>
        <p>{exam.status} · {exam.duration} minutes</p>
        {exam.availableFrom && <p>Opens {new Date(exam.availableFrom).toLocaleString()}</p>}
        {exam.availableUntil && <p>Closes {new Date(exam.availableUntil).toLocaleString()}</p>}
        <p>{exam.instructions}</p>
        {exam.attemptStatus && exam.attemptStatus !== 'in_progress' ? <Link to="/student/exam-history">Submitted · View history</Link> : exam.status === 'ongoing' && <Link to={'/student/exam-taking?examId=' + encodeURIComponent(exam.id)}>Start or resume exam</Link>}
      </section>)}
    </>}</Resource>
  </Page>
}
