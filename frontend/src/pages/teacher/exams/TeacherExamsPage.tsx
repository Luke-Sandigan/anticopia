import { Link } from 'react-router-dom'
import { Action, Page, Resource, Selection, type Exam } from '../../../lib/assessment'

function schedule(fields: FormData) {
  return {
    availableFrom: new Date(String(fields.get('start'))).toISOString(),
    availableUntil: new Date(String(fields.get('end'))).toISOString(),
  }
}

function Questions({ path }: { path: string }) {
  return <Resource<{ exam: Exam }> path={path}>{({ exam }, refresh) => <>
    {exam.questions.map((item, index) => <div key={item.id}>
      <p>{index + 1}. {item.question}</p>
      <Action method="DELETE" label="Remove" path={path + '/questions/' + item.id} done={refresh} />
      {index > 0 && <Action method="PATCH" label="Move up" path={path + '/questions/order'} done={refresh} body={() => {
        const ids = exam.questions.map(question => question.id)
        ids.splice(index, 1)
        ids.splice(index - 1, 0, item.id)
        return { questionIds: ids }
      }} />}
    </div>)}
    <Resource<{ questions: { id: string; text: string }[] }> path="/questions">{({ questions }) =>
      <Action label="Add selected questions" path={path + '/questions'} done={refresh} body={fields => ({ questionIds: fields.getAll('question') })}>
        {questions.filter(q => !exam.questions.some(item => item.id === q.id)).map(q =>
          <label key={q.id}><input type="checkbox" name="question" value={q.id} /> {q.text}</label>)}
        <Link to="/teacher/question-bank">Open question bank</Link>
      </Action>}
    </Resource>
  </>}</Resource>
}

export function TeacherExamsPage() {
  const selected = new URLSearchParams(location.search).get('examId')
  return <Page title="Exams"><Resource<{ exams: Exam[] }> path="/exams">{({ exams }, refresh) => <>
    <section className="dashboard-panel"><h2>Create exam</h2><Selection classes>{id =>
      <Action path={'/classes/' + id + '/exams'} label="Create draft" done={refresh} body={fields => ({
        title: fields.get('title'), duration: Number(fields.get('duration')), instructions: fields.get('instructions'),
        passingScore: Number(fields.get('passing')), detectTabSwitches: fields.has('tabs'), showCorrectAnswers: fields.has('keys'),
      })}>
        <input name="title" required placeholder="Exam title" /><textarea name="instructions" placeholder="Instructions" />
        <label>Minutes <input name="duration" type="number" required min="1" max="1440" defaultValue="60" /></label>
        <label>Passing % <input name="passing" type="number" required min="0" max="100" defaultValue="60" /></label>
        <label><input name="tabs" type="checkbox" defaultChecked /> Detect tab switches</label>
        <label><input name="keys" type="checkbox" /> Show correct answers after release</label>
      </Action>}</Selection></section>
    {[...exams].sort((left, right) => Number(right.id === selected) - Number(left.id === selected)).map(exam => {
      const path = '/exams/' + encodeURIComponent(exam.id)
      return <section className="dashboard-panel" key={exam.id}>
        <h2>{exam.title} · {exam.classCode} · {exam.status}</h2>
        <p>{exam.duration} minutes {exam.availableFrom && '· ' + new Date(exam.availableFrom).toLocaleString()}</p>
        {exam.status === 'draft' && <>
          <details><summary>Questions and preview</summary><Questions path={path} /></details>
          <Action path={path} method="PATCH" label="Save exam window" body={schedule} done={refresh}>
            <label>From <input type="datetime-local" required name="start" /></label>
            <label>Until <input type="datetime-local" required name="end" /></label>
          </Action>
          <details><summary>Schedule directly</summary>
            <Action path={path + '/schedule'} label="Schedule exam" body={schedule} done={refresh}>
              <label>From <input name="start" type="datetime-local" required /></label>
              <label>Until <input name="end" type="datetime-local" required /></label>
            </Action>
          </details>
          <Action path={path + '/publish'} label="Publish saved window" done={refresh} confirm />
        </>}
        {exam.status === 'scheduled' && <Action path={path + '/unpublish'} label="Unpublish" done={refresh} />}
        <Action path={path + '/duplicate'} label="Duplicate" done={refresh} />
        <Action path={path} method="DELETE" label="Archive" confirm done={refresh} />
        <Link to={'/grading?examId=' + exam.id}>Grade submissions</Link>
      </section>
    })}
  </>}</Resource></Page>
}
