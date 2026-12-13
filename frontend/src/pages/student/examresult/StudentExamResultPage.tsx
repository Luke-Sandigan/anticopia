import { useSearchParams } from 'react-router-dom'
import { Page, Resource } from '../../../lib/assessment'

type Result = { score: number; passed: boolean; answers: { id: string; question: { question: string; correctAnswer?: string }; feedback: string; response: string; score: number }[] }

export default function StudentExamResultPage() {
  const [params] = useSearchParams()
  const id = params.get('attemptId')
  return <Page student title="Exam result">{id ? <Resource<Result> skeleton="cards" path={'/attempts/' + encodeURIComponent(id) + '/results'}>{data => <>
    <h2>{data.score}% · {data.passed ? 'Passed' : 'Below passing score'}</h2>
    {data.answers.map(answer => <section className="dashboard-panel" key={answer.id}>
      <h2>{answer.question?.question}</h2><p>{String(answer.response ?? '')} · {answer.score} pts</p>
      {answer.question?.correctAnswer && <p>Correct answer · {answer.question.correctAnswer}</p>}
      <p>{answer.feedback}</p>
    </section>)}
  </>}</Resource> : <p>Select a result from exam history.</p>}</Page>
}
