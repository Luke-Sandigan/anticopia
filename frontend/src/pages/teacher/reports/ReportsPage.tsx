import { eventLabel } from '../../../lib/teacherDashboardApi'
import { Page, Resource, Selection, Stats } from '../../../lib/assessment'

type Summary = { gradedSubmissions: number; average: number; passRate: number; highest: number; lowest: number }
type Analytics = { summary: Summary; scoreDistribution: { label: string; count: number }[]; questions: { id: string; question: string; correctRate: number }[] }
type Integrity = { summary: { totalFlags: number; studentsFlagged: number; byType: { type: string; count: number }[] } }

export function ReportsPage() {
  return <Page title="Reports">
    <section className="dashboard-panel"><h2>Class performance</h2>
      <Selection classes>{id => <Resource<{ trends: { id: string; title: string; summary: Summary }[] }> path={'/classes/' + id + '/analytics'}>
        {data => <>{!data.trends.length && <p>No exams to report yet.</p>}{data.trends.map(item => <p className="record-row" key={item.id}>{item.title} · {item.summary.gradedSubmissions} graded · {item.summary.average}% average</p>)}</>}
      </Resource>}</Selection>
    </section>
    <section className="dashboard-panel"><h2>Exam analysis</h2><Selection>{id => <>
      <Resource<Analytics> path={'/exams/' + id + '/analytics'}>{data => <>
        <Stats values={{ Graded: data.summary.gradedSubmissions, Average: data.summary.gradedSubmissions ? data.summary.average + '%' : '—',
          'Pass rate': data.summary.gradedSubmissions ? data.summary.passRate + '%' : '—' }} />
        <h2>Score distribution</h2>
        {data.scoreDistribution.map(bucket => <p className="distribution-row" key={bucket.label}>{bucket.label}% <meter max={data.summary.gradedSubmissions || 1} value={bucket.count} /> {bucket.count}</p>)}
        <h2>Question performance</h2>
        {data.questions.map(item => <p className="record-row" key={item.id}>{item.question} · {item.correctRate}% correct</p>)}
      </>}</Resource>
      <Resource<Integrity> path={'/exams/' + id + '/integrity-report'}>{({ summary }) => <>
        <h2>Integrity report</h2><p>{summary.totalFlags} flags across {summary.studentsFlagged} graded students</p>
        {summary.byType.map(item => <p key={item.type}>{eventLabel(item.type)} · {item.count}</p>)}
      </>}</Resource>
    </>}</Selection></section>
  </Page>
}
