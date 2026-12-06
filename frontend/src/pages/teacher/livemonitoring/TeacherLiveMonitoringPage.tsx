import { Link, useParams } from 'react-router-dom'
import { Page, Resource, Selection } from '../../../lib/assessment'
import type { ExamAlert } from '../../../lib/teacherDashboardApi'

export function TeacherLiveMonitoringPage() {
  const { studentId } = useParams()
  return <Page title="Live monitoring"><Selection>{id =>
    <section className="dashboard-panel">
      <h2>Exam activity</h2>
      {!studentId && <Resource<{ submissions: { id: string; studentId: string; student?: { name: string }; status: string }[] }> poll path={'/exams/' + id + '/submissions?status=in_progress'}>
        {data => <>{data.submissions.length} in progress
          {data.submissions.map(item => <p key={item.id}><Link to={'/teacher/live-monitoring/' + encodeURIComponent(item.studentId) + '?examId=' + id}>{item.student?.name ?? item.studentId}</Link></p>)}
        </>}
      </Resource>}
      {studentId && <Link to={'/teacher/live-monitoring?examId=' + id}>Back to exam</Link>}
      <Resource<ExamAlert[]> poll path={'/dashboard/exams/' + id + '/alerts' + (studentId ? '?studentId=' + encodeURIComponent(studentId) : '')}>
        {alerts => <>{!alerts.length && <p>No alerts.</p>}{alerts.map(alert => <p key={alert.alertId}>
          {new Date(alert.createdAt).toLocaleString()} · {alert.studentName ?? alert.studentId} · {alert.eventType} · {alert.status}
        </p>)}</>}
      </Resource>
    </section>
  }</Selection></Page>
}
