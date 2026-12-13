import { useState } from 'react'
import { Action, Page, Resource, Selection, Stats } from '../../../lib/assessment'

type Submission = { id: string; studentId: string; student?: { name: string }; status: string; percentage: number }
type Answer = { id: string; question: { question: string; points: number }; response: string; score: number; feedback: string }

export function SubmissionsGradingPage() {
  const [opened, setOpened] = useState('')
  const [pending, setPending] = useState(false)
  return <Page title="Submissions and grading"><Selection>{id =>
    <Resource<{ submissions: Submission[] }> skeleton="records" path={'/exams/' + id + '/submissions'}>{({ submissions }, reload) => <>
      <Stats values={{ Submitted: submissions.length, 'Awaiting grading': submissions.filter(item => item.status !== 'graded').length,
        Graded: submissions.filter(item => item.status === 'graded').length }} />
      <label><input type="checkbox" checked={pending} onChange={event => setPending(event.target.checked)} /> Awaiting grading only</label>
      {pending && submissions.length > 0 && submissions.every(item => item.status === 'graded') && <p>All submissions graded.</p>}
      {!submissions.length && <p>No submissions yet.</p>}
      {submissions.filter(item => !pending || item.status !== 'graded').map(item => {
        const path = '/submissions/' + item.id
        return <section className="dashboard-panel" key={item.id}>
          <div className="record-row"><div><h2>{item.student?.name ?? item.studentId}</h2>
            <small>{item.status.replaceAll('_', ' ')} · {item.percentage}%</small></div>
            <button onClick={() => setOpened(opened === item.id ? '' : item.id)}>{opened === item.id ? 'Close' : 'Review answers'}</button>
          </div>
          {opened === item.id && <>
          <Resource<{ submission: { answers: Answer[] } }> path={path}>{({ submission }, refresh) => <>
            {submission.answers.map(answer => <div className="question-row" key={answer.id}>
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
          </>}
        </section>
      })}
      {!!submissions.length && <Action path={'/exams/' + id + '/release-results'} label="Release results" done={reload} confirm />}
    </>}</Resource>
  }</Selection></Page>
}
