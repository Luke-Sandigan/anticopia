import { Link, useParams } from 'react-router-dom'
import { Action, Page, Resource, Selection } from '../../../lib/assessment'
import { eventLabel, type ExamAlert } from '../../../lib/teacherDashboardApi'

type Monitor = {
  maxViolations: number | null
  students: { studentId: string; name: string; submissionId?: string; violations: number; status: string }[]
}

export function TeacherLiveMonitoringPage() {
  const { studentId } = useParams()
  return <Page title="Live monitoring"><Selection>{id =>
    <div className="live-layout">
      <section>
        {studentId && <Link to={'/teacher/live-monitoring?examId=' + id}>← All students</Link>}
        <Resource<Monitor> skeleton="classes" poll path={'/exams/' + id + '/monitor'}>{({ students, maxViolations }, refresh) => <>
          <div className="record-row"><h2>{students.filter(student => student.status === 'in_progress').length} active · {students.length} enrolled</h2>
            <span>{maxViolations ? 'Limit: ' + maxViolations : 'No automatic limit'}</span></div>
          {!students.length && <p>No students enrolled.</p>}
          <div className="tile-grid">{students.filter(item => !studentId || item.studentId === studentId).map(item => {
            const active = item.status === 'in_progress'
            const status = active ? 'Active' : item.status === 'waiting' ? 'Not started' :
              item.status === 'terminated' ? 'Terminated' : item.status === 'expired' ? 'Time expired' : 'Done'
            return <article key={item.studentId} className={'monitor-tile' + (active ? ' taking' : '')}>
              <Link to={'/teacher/live-monitoring/' + encodeURIComponent(item.studentId) + '?examId=' + id}>{item.name}</Link>
              <small>{item.studentId} · {status}</small>
              <strong>{item.violations}</strong> violations
              {active && item.submissionId && <div className="danger"><Action label="Terminate exam"
                path={'/exams/' + id + '/attempts/' + encodeURIComponent(item.submissionId) + '/terminate'}
                confirm={item.name + ' will lose access immediately and cannot restart this exam.'} done={refresh} /></div>}
            </article>
          })}</div>
        </>}</Resource>
      </section>
      <aside className="dashboard-panel"><h2>Violation log</h2>
        <Resource<ExamAlert[]> poll path={'/dashboard/exams/' + id + '/alerts' + (studentId ? '?studentId=' + encodeURIComponent(studentId) : '')}>
          {alerts => <>{!alerts.length && <p>No violations recorded.</p>}{alerts.map(alert => <article className="event-box" key={alert.alertId}>
            <strong>{eventLabel(alert.eventType)}</strong>
            <p>{alert.studentName ?? alert.studentId} · {alert.status}</p>
            {alert.details && <p>{alert.details}</p>}
            <time dateTime={alert.createdAt}>{new Date(alert.createdAt).toLocaleString()}</time>
          </article>)}</>}
        </Resource>
      </aside>
    </div>
  }</Selection></Page>
}
