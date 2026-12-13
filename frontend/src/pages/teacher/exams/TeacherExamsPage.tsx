import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Modal } from '../../../components/shared/Modal'
import { QuestionBrowser } from '../../../components/teacher/QuestionBrowser'
import { Action, Page, Resource, Selection, type Exam } from '../../../lib/assessment'

function localTime(date: Date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

function Timing({ exam }: { exam?: Exam }) {
  const [minutes, setMinutes] = useState(String(exam?.duration ?? 60))
  const [start, setStart] = useState(exam?.availableFrom ? localTime(new Date(exam.availableFrom)) : '')
  const [end, setEnd] = useState(exam?.availableUntil ? localTime(new Date(exam.availableUntil)) : '')
  function calculate(from: string, duration: string) {
    const time = Date.parse(from) + Number(duration) * 60000
    setEnd(Number.isFinite(time) && Number(duration) >= 1 && Number(duration) <= 1440 ? localTime(new Date(time)) : '')
  }
  return <div className="field-grid">
    <label>Duration (minutes)<input name="duration" type="number" required min="1" max="1440" value={minutes}
      onChange={event => { setMinutes(event.target.value); calculate(start, event.target.value) }} /></label>
    <label>Maximum violations<input name="limit" type="number" min="1" placeholder="No limit" defaultValue={exam?.maxViolations ?? ''} /></label>
    <label>From<input type="datetime-local" name="start" required={!!end} value={start}
      onChange={event => { setStart(event.target.value); calculate(event.target.value, minutes) }} /></label>
    <label>To<input type="datetime-local" name="end" required={!!start} value={end} onChange={event => setEnd(event.target.value)} /></label>
  </div>
}

function timing(fields: FormData) {
  return {
    duration: Number(fields.get('duration')),
    maxViolations: fields.get('limit') ? Number(fields.get('limit')) : null,
    ...(fields.get('start') ? {
      availableFrom: new Date(String(fields.get('start'))).toISOString(),
      availableUntil: new Date(String(fields.get('end'))).toISOString(),
    } : {}),
  }
}

function Questions({ exam, refresh }: { exam: Exam; refresh: () => void }) {
  const path = '/exams/' + encodeURIComponent(exam.id) + '/questions'
  const [selected, setSelected] = useState<string[]>([])
  const [browse, setBrowse] = useState(!exam.questions.length)
  const included = new Set(exam.questions.map(item => item.id))
  return <>
    <div className="tools">
      <button aria-pressed={!browse} onClick={() => setBrowse(false)}>Preview ({exam.questions.length})</button>
      <button aria-pressed={browse} onClick={() => setBrowse(true)}>Add from bank</button>
      <Link to="/teacher/question-bank">Create a question</Link>
    </div>
    {browse ? <>
      <QuestionBrowser excluded={included}>{item => <label>
        <input type="checkbox" checked={selected.includes(item.id)} onChange={event => {
          setSelected(event.target.checked ? [...selected, item.id] : selected.filter(id => id !== item.id))
        }} /> {item.text}
      </label>}</QuestionBrowser>
      <Action label={'Add selected (' + selected.length + ')'} path={path} done={() => {
        setSelected([]); setBrowse(false); refresh()
      }} body={() => {
        if (!selected.length) throw new Error('You must choose at least one question')
        return { questionIds: selected }
      }} />
    </> : <>
      {!exam.questions.length && <p>Choose questions from the bank to preview this exam.</p>}
      {exam.questions.map((item, index) => <div key={item.id} className="question-row">
        <strong>{index + 1}. {item.question}</strong><small>{item.type} · {item.points} pts</small>
        {item.choices?.map(choice => <p key={choice}>{choice}</p>)}
        <div className="tools">
          {index > 0 && <Action method="PATCH" label="Move up" path={path + '/order'} done={refresh} body={() => {
            const ids = exam.questions.map(question => question.id)
            ids.splice(index, 1)
            ids.splice(index - 1, 0, item.id)
            return { questionIds: ids }
          }} />}
          <div className="danger"><Action method="DELETE" label="Remove" path={path + '/' + encodeURIComponent(item.id)} done={refresh} /></div>
        </div>
      </div>)}
    </>}
  </>
}

function ExamCard({ exam, refresh }: { exam: Exam; refresh: () => void }) {
  const path = '/exams/' + encodeURIComponent(exam.id)
  const [editing, setEditing] = useState(false)
  return <section className="dashboard-panel">
    <div className="record-row"><h2>{exam.title}</h2><span className="badge">{exam.status}</span></div>
    <p>{exam.classCode} · {exam.duration} min · {exam.questionCount} questions · {exam.totalPoints} pts</p>
    <p>{exam.availableFrom ? new Date(exam.availableFrom).toLocaleString() : 'Unscheduled'}
      {exam.availableUntil && ' – ' + new Date(exam.availableUntil).toLocaleString()}</p>
    {exam.status === 'draft' && <>
      <details><summary>Schedule and violation limit</summary>
        <Action path={path} method="PATCH" label="Save settings" body={timing} done={refresh}>
          <Timing key={[exam.duration, exam.maxViolations, exam.availableFrom, exam.availableUntil].join()} exam={exam} />
        </Action>
      </details>
      <div className="tools">
        <button onClick={() => setEditing(!editing)}>{editing ? 'Close questions' : 'Manage questions'}</button>
        <Action path={path + '/publish'} label="Publish draft" done={refresh}
          confirm="Publish using the saved schedule? Students will see the exam." />
      </div>
      {editing && <Resource<{ exam: Exam }> path={path}>{(data, reload) =>
        <Questions exam={data.exam} refresh={() => { reload(); refresh() }} />}</Resource>}
    </>}
    <div className="tools exam-tools">
      <Action path={path + '/duplicate'} label="Duplicate" done={refresh} />
      <div className="danger"><Action path={path} method="DELETE" label="Archive" confirm={'Archive ' + exam.title + '?'} done={refresh} /></div>
      {exam.status === 'scheduled' && <Action path={path + '/unpublish'} label="Unpublish" done={refresh} confirm />}
      {exam.status !== 'draft' && <Link to={'/grading?examId=' + encodeURIComponent(exam.id)}>Grade submissions</Link>}
    </div>
  </section>
}

export function TeacherExamsPage() {
  const selected = new URLSearchParams(location.search).get('examId')
  const [open, setOpen] = useState(false)
  return <Page title="Exams"><Resource<{ exams: Exam[] }> skeleton="cards" path="/exams">{({ exams }, refresh) => <>
    <div className="tools"><button onClick={() => setOpen(true)}>Create exam</button></div>
    <Modal open={open} onClose={() => setOpen(false)} title="Create exam">
      <Selection classes>{id =>
        <Action path={'/classes/' + id + '/exams'} label="Save draft" done={() => { setOpen(false); refresh() }} body={fields => ({
          title: fields.get('title'), instructions: fields.get('instructions'), ...timing(fields),
          passingScore: Number(fields.get('passing')), detectTabSwitches: fields.has('tabs'), showCorrectAnswers: fields.has('keys'),
        })}>
          <label>Exam title<input name="title" required maxLength={200} /></label>
          <label>Instructions<textarea name="instructions" /></label>
          <Timing />
          <label>Passing score (%)<input name="passing" type="number" required min="0" max="100" defaultValue="60" /></label>
          <label><input name="tabs" type="checkbox" defaultChecked /> Detect tab switches</label>
          <label><input name="keys" type="checkbox" /> Show correct answers after release</label>
        </Action>}
      </Selection>
      <button className="quiet" onClick={() => setOpen(false)}>Cancel</button>
    </Modal>
    {!exams.length && <p>No exams yet.</p>}
    {[...exams].sort((left, right) => Number(right.id === selected) - Number(left.id === selected)).map(exam =>
      <ExamCard key={exam.id} exam={exam} refresh={refresh} />)}
  </>}</Resource></Page>
}
