import { Link } from 'react-router-dom'
import { Page, Resource } from '../../../lib/assessment'

type History = { attempts: { attemptId: string; examTitle: string; className: string; dateTaken: string; score: number | null }[] }

export default function StudentExamHistoryPage() {
  return <Page student title="Exam history"><Resource<History> path="/student/exam-history">{({ attempts }) => <>
    {!attempts.length && <p>No submitted exams.</p>}
    {attempts.map(item => <section className="dashboard-panel" key={item.attemptId}>
      <h2>{item.examTitle} · {item.className}</h2><p>{new Date(item.dateTaken).toLocaleString()}</p>
      {item.score === null ? 'Results pending' : <Link to={'/student/exam-result?attemptId=' + encodeURIComponent(item.attemptId)}>Review result · {item.score}%</Link>}
    </section>)}
  </>}</Resource></Page>
}
