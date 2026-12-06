import { useState } from 'react'
import { Action, Page, Resource } from '../../../lib/assessment'

type Question = { id: string; topic: string; text: string; points: number; options: string[]; correctAnswer?: string; type: string }

function Editor({ item, refresh }: { item?: Question; refresh: () => void }) {
  const [type, setType] = useState(item?.type ?? 'multiple_choice')
  return <Action path={item ? '/questions/' + item.id : '/questions'} method={item ? 'PATCH' : 'POST'}
    label={item ? 'Save changes' : 'Add question'} done={refresh}
    body={fields => ({
      type, topic: fields.get('topic'), text: fields.get('text'), points: Number(fields.get('points')),
      options: type === 'multiple_choice' ? String(fields.get('options')).split('\n').map(value => value.trim()).filter(Boolean) : [],
      correctAnswer: fields.get('answer') ?? undefined,
    })}>
    <input name="topic" placeholder="Topic" defaultValue={item?.topic} />
    <textarea name="text" required placeholder="Question" defaultValue={item?.text} />
    <select aria-label="Question type" value={type} onChange={event => setType(event.target.value)}>
      <option value="multiple_choice">Multiple choice</option><option value="true_false">True / false</option><option value="essay">Essay</option>
    </select>
    {type === 'multiple_choice' && <><textarea name="options" required placeholder="One choice per line" defaultValue={item?.options.join('\n')} />
      <input required name="answer" placeholder="Correct choice" defaultValue={item?.correctAnswer} /></>}
    {type === 'true_false' && <select name="answer" defaultValue={item?.correctAnswer}><option>True</option><option>False</option></select>}
    <label>Points <input type="number" name="points" min="0.01" step="any" required defaultValue={item?.points ?? 1} /></label>
  </Action>
}

export function TeacherQuestionBankPage() {
  return <Page title="Question bank"><Resource<{ questions: Question[] }> path="/questions">{({ questions }, refresh) => <>
    <section className="dashboard-panel"><Editor refresh={refresh} /></section>
    {!questions.length && <p>No questions yet.</p>}
    {questions.map(item => <section className="dashboard-panel" key={item.id}>
      <h2>{item.topic} · {item.points} pts</h2><p>{item.text}</p>
      {item.options.map(option => <p key={option}>{option}</p>)}
      <details><summary>Edit question</summary><Editor item={item} refresh={refresh} /></details>
      <Action label="Delete question" method="DELETE" path={'/questions/' + item.id} done={refresh} confirm />
    </section>)}
  </>}</Resource></Page>
}
