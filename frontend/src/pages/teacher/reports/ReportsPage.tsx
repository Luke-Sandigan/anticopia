import { Page, Resource, Selection } from '../../../lib/assessment'

type Summary = { gradedSubmissions: number; average: number; passRate: number; highest: number; lowest: number }
type Analytics = { summary: Summary; scoreDistribution: { label: string; count: number }[]; questions: { id: string; question: string; correctRate: number }[] }
type Integrity = { summary: { totalFlags: number; studentsFlagged: number; byType: { type: string; count: number }[] } }

export function ReportsPage() {
  return <Page title="Reports">
    <section className="dashboard-panel"><h2>Class performance</h2>
      <Selection classes>{id => <Resource<{ trends: { id: string; title: string; summary: Summary }[] }> path={'/classes/' + id + '/analytics'}>
        {data => <>{!data.trends.length && <p>No exams to report yet.</p>}{data.trends.map(item => <p key={item.id}>{item.title} · {item.summary.gradedSubmissions} graded · {item.summary.average}% average</p>)}</>}
      </Resource>}</Selection>
    </section>
    <section className="dashboard-panel"><h2>Exam analysis</h2><Selection>{id => <>
      <Resource<Analytics> path={'/exams/' + id + '/analytics'}>{data => <>
        <p>{data.summary.gradedSubmissions} graded · Average {data.summary.average}% · Pass rate {data.summary.passRate}%</p>
        {data.scoreDistribution.map(bucket => <p key={bucket.label}>{bucket.label}% <meter max={data.summary.gradedSubmissions || 1} value={bucket.count} /> {bucket.count}</p>)}
        {data.questions.map(item => <p key={item.id}>{item.question} · {item.correctRate}% correct</p>)}
      </>}</Resource>
      <Resource<Integrity> path={'/exams/' + id + '/integrity-report'}>{({ summary }) => <>
        <h2>Integrity report</h2><p>{summary.totalFlags} flags across {summary.studentsFlagged} graded students</p>
        {summary.byType.map(item => <p key={item.type}>{item.type} · {item.count}</p>)}
      </>}</Resource>
    </>}</Selection></section>
  </Page>
}
