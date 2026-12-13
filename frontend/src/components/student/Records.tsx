import { Link } from 'react-router-dom'
import { Resource, Stats } from '../../lib/assessment'
import type { ClassDetails } from '../../lib/classesApi'

type History = {
  violationCount?: number
  attempts: { attemptId: string; examTitle: string; className: string; dateTaken: string; score: number | null }[]
}

export function ClassCards({ classes }: { classes: ClassDetails[] }) {
  return <div className="tile-grid">{classes.map(item =>
    <Link className="course-tile" key={item.id} to={'/student/classes?classId=' + encodeURIComponent(item.id)}>
      <span>{item.code} · {item.section}</span>
      <h2>{item.name}</h2>
      {item.teacher && <span>{item.teacher.firstName} {item.teacher.lastName}</span>}
      <strong>View results →</strong>
    </Link>)}
    {!classes.length && <p>Ask your teacher for a code to join your first class.</p>}
  </div>
}

export function Records({ classId, classCount }: { classId?: string; classCount?: number }) {
  const query = classId ? '?classId=' + encodeURIComponent(classId) : ''
  return <Resource<History> skeleton={classCount === undefined ? 'records' : 'stats'} path={'/student/exam-history' + query}>{({ attempts, violationCount }) => {
    const scores = attempts.flatMap(item => item.score === null ? [] : [item.score])
    const average = scores.length ? (scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(1) + '%' : '—'
    return <>
      <Stats values={{
        ...(classCount === undefined ? { Pending: attempts.length - scores.length } : { Classes: classCount }),
        Submitted: attempts.length, 'Released average': average, Violations: violationCount ?? '—',
      }} />
      {classCount === undefined && <section className="dashboard-panel">
        <h2>Exam results</h2>
        {!attempts.length && <p>No submitted exams yet.</p>}
        {attempts.map(item => <div className="record-row" key={item.attemptId}>
          <div><strong>{item.examTitle}</strong>
            <small>{item.className} · {new Date(item.dateTaken).toLocaleString()}</small></div>
          {item.score === null ? <span className="badge">Pending release</span> :
            <Link to={'/student/exam-result?attemptId=' + encodeURIComponent(item.attemptId)}>Review · {item.score}%</Link>}
        </div>)}
      </section>}
    </>
  }}</Resource>
}
