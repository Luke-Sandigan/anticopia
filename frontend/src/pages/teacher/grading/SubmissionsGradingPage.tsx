import { Action, Page, Resource, Selection } from '../../../lib/assessment'

type Submission = { id: string; studentId: string; student?: { name: string }; status: string; percentage: number }
type Answer = { id: string; question: { question: string; points: number }; response: string; score: number; feedback: string }

export function SubmissionsGradingPage() {
  return <Page title="Submissions and grading"><Selection>{id =>
    <Resource<{ submissions: Submission[] }> path={'/exams/' + id + '/submissions'}>{({ submissions }, reload) => <>
      {!submissions.length && <p>No submissions yet.</p>}
      {submissions.map(item => {
        const path = '/submissions/' + item.id
        return <section className="dashboard-panel" key={item.id}>
          <h2>{item.student?.name ?? item.studentId} · {item.status.replaceAll('_', ' ')} · {item.percentage}%</h2>
          <Resource<{ submission: { answers: Answer[] } }> path={path}>{({ submission }, refresh) => <>
            {submission.answers.map(answer => <div key={answer.id}>
              <p>{answer.question?.question}</p><p>{String(answer.response ?? '')}</p>
              {item.status === 'graded' ? <p>{answer.score} pts · {answer.feedback}</p> :
                <Action path={path + '/answers/' + answer.id} method="PATCH" done={() => { refresh(); reload() }}
                  label="Save score" body={fields => ({ score: Number(fields.get('score')), feedback: fields.get('feedback') })}>
                  <label>Points <input required name="score" type="number" step="any" min="0" max={answer.question?.points} defaultValue={answer.score} /> / {answer.question?.points}</label>
                  <textarea name="feedback" placeholder="Feedback" defaultValue={answer.feedback} />
                </Action>}
            </div>)}
          </>}</Resource>
          {item.status !== 'graded' && <Action path={path + '/finalize'} label="Finalize saved scores" done={reload} confirm />}
        </section>
      })}
      {!!submissions.length && <Action path={'/exams/' + id + '/release-results'} label="Release results" done={reload} confirm />}
    </>}</Resource>
  }</Selection></Page>
}
