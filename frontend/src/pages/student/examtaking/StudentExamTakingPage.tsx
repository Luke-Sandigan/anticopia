import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { authenticatedRequest } from '../../../lib/authApi'
import { Page, type Exam } from '../../../lib/assessment'

type Attempt = Pick<Exam, 'title' | 'questions'> & { expiresAt: string; answers: Record<string, string>; detectTabSwitches: boolean }

export function StudentExamTakingPage() {
  const [params] = useSearchParams()
  const id = params.get('examId')
  return <Page student title="Exam">{id ? <AttemptForm key={id} path={'/exams/' + encodeURIComponent(id)} /> : <p>Select an exam first.</p>}</Page>
}

function AttemptForm({ path }: { path: string }) {
  const navigate = useNavigate()
  const [attempt, setAttempt] = useState<Attempt>()
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    let active = true
    void authenticatedRequest<Attempt>(path + '/attempt', { method: 'POST' }).then(data => {
      if (active) { setAttempt(data); setAnswers(data.answers) }
    }).catch(error => { if (active) setMessage(String(error)) })
    return () => { active = false }
  }, [path])
  useEffect(() => {
    if (!attempt) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    function report(type: string) {
      void authenticatedRequest(path + '/events', { method: 'POST', body: JSON.stringify({ type }), keepalive: true })
        .catch(() => setMessage('Could not record monitoring event.'))
    }
    function visibility() { if (document.hidden && attempt?.detectTabSwitches) report('tab_switch') }
    function copy() { report('copied_text') }
    function paste() { report('pasted_text') }
    document.addEventListener('visibilitychange', visibility)
    document.addEventListener('copy', copy)
    document.addEventListener('paste', paste)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', visibility)
      document.removeEventListener('copy', copy)
      document.removeEventListener('paste', paste)
    }
  }, [path, attempt])
  async function save(final: boolean) {
    if (busy || (final && !window.confirm('Submit your answers for grading?'))) return
    setBusy(true)
    try {
      await authenticatedRequest(path + (final ? '/submit' : '/attempt'), {
        method: final ? 'POST' : 'PATCH', body: JSON.stringify({ answers }),
      })
      if (final) navigate('/student/exam-history', { replace: true })
      else setMessage('Answers saved.')
    } catch (error) { setMessage(String(error)) }
    finally { setBusy(false) }
  }
  if (!attempt) return <p>{message || 'Opening exam…'}</p>
  const seconds = Math.ceil((Date.parse(attempt.expiresAt) - now) / 1000)
  return <section className="dashboard-panel">
    <h2>{attempt.title}</h2>
    <p>{seconds > 0 ? Math.floor(seconds / 60) + ' min ' + seconds % 60 + ' sec remaining' : 'Time expired'}</p>
    <p>Copy and paste events{attempt.detectTabSwitches ? ' and tab changes' : ''} are recorded.</p>
    <fieldset disabled={busy || seconds <= 0}>
      {attempt.questions.map((q, index) => {
        const choices = q.type === 'True/false' ? ['True', 'False'] : q.choices
        function change(value: string) { setAnswers(previous => ({ ...previous, [q.id]: value })); setMessage('Unsaved changes') }
        return <fieldset key={q.id}><legend>{index + 1}. {q.question} ({q.points} pts)</legend>
          {choices?.length ? choices.map(choice => <label key={choice}><input type="radio" name={q.id} checked={answers[q.id] === choice} onChange={() => change(choice)} /> {choice}</label>)
            : <textarea maxLength={10000} value={answers[q.id] ?? ''} onChange={event => change(event.target.value)} />}
        </fieldset>
      })}
      <button onClick={() => save(false)}>Save answers</button>
      <button onClick={() => save(true)}>Submit exam</button>
    </fieldset>
    <p role="status">{message}</p>
  </section>
}
