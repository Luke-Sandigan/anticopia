import { Skeleton } from '../../../components/shared/Skeleton'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { authenticatedRequest } from '../../../lib/authApi'
import { Modal } from '../../../components/shared/Modal'
import { Page, type Exam } from '../../../lib/assessment'

type AttemptState = { status: string; terminationReason?: string; violationCount: number }
type Attempt = Pick<Exam, 'title' | 'questions' | 'maxViolations'> & { expiresAt: string; answers: Record<string, string>; detectTabSwitches: boolean }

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
  const [confirming, setConfirming] = useState(false)
  const [shortcutNotice, setShortcutNotice] = useState(false)
  const [ended, setEnded] = useState('')
  const [violations, setViolations] = useState(0)
  function updateStatus(data?: AttemptState) {
    if (!data) return
    setViolations(count => Math.max(count, data.violationCount ?? 0))
    if (data.status === 'terminated') {
      setEnded(data.terminationReason === 'limit' ? 'You reached the violation limit.' : 'Your teacher ended your attempt.')
    }
  }
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    let active = true
    void authenticatedRequest<Attempt & AttemptState>(path + '/attempt', { method: 'POST' }).then(data => {
      if (active) { updateStatus(data); setAttempt(data); setAnswers(data.answers) }
    }).catch(error => {
      if (!active) return
      if (error instanceof Error && error.message === 'Exam terminated') setEnded('This attempt has already ended.')
      else setMessage(String(error))
    })
    return () => { active = false }
  }, [path])
  useEffect(() => {
    if (!attempt || ended || Date.parse(attempt.expiresAt) <= Date.now()) return
    const controller = new AbortController()
    let checkTimer: number
    async function check() {
      try {
        const state = await authenticatedRequest<AttemptState>(path + '/attempt', { signal: controller.signal })
        if (!controller.signal.aborted) updateStatus(state)
      } catch (error) {
        if (controller.signal.aborted) return
        setMessage(error instanceof Error ? error.message : 'Could not verify attempt status.')
      }
      if (!controller.signal.aborted) checkTimer = window.setTimeout(check, 4000)
    }
    checkTimer = window.setTimeout(check, 4000)
    const deadline = Date.parse(attempt.expiresAt)
    const timer = setInterval(() => {
      setNow(Date.now())
      if (Date.now() >= deadline) {
        controller.abort()
        clearTimeout(checkTimer)
        clearInterval(timer)
      }
    }, 1000)
    function report(type: string) {
      if (controller.signal.aborted || Date.now() >= deadline) return
      void authenticatedRequest<AttemptState>(path + '/events', { method: 'POST', body: JSON.stringify({ type }), keepalive: true })
        .then(updateStatus)
        .catch(() => setMessage('Could not record monitoring event.'))
    }
    function visibility() { if (document.hidden && attempt?.detectTabSwitches) report('tab_switch') }
    function copy() { report('copied_text') }
    function paste() { report('pasted_text') }
    // Some browsers deliver Print Screen only on release. Count a down/up pair once.
    let printScreenDown = false
    const mac = /Mac|iPhone|iPad/.test(navigator.platform)
    function screenshotShortcut(event: KeyboardEvent) {
      if (event.repeat || controller.signal.aborted || Date.now() >= deadline) return
      const printScreen = event.key === 'PrintScreen' || event.code === 'PrintScreen'
      if (printScreen) {
        const released = event.type === 'keyup'
        const alreadyReported = released && printScreenDown
        printScreenDown = !released
        if (alreadyReported) return
      } else {
        if (event.type !== 'keydown' || !event.metaKey || !event.shiftKey || event.altKey) return
        const matches = mac
          ? ['Digit3', 'Digit4', 'Digit5'].includes(event.code)
          : !event.ctrlKey && (event.code === 'KeyS' || event.key.toLowerCase() === 's')
        if (!matches) return
      }
      report('screenshot_attempt')
      setConfirming(false)
      setShortcutNotice(true)
    }
    document.addEventListener('keydown', screenshotShortcut)
    document.addEventListener('keyup', screenshotShortcut)
    document.addEventListener('visibilitychange', visibility)
    document.addEventListener('copy', copy)
    document.addEventListener('paste', paste)
    return () => {
      controller.abort()
      clearTimeout(checkTimer)
      clearInterval(timer)
      document.removeEventListener('visibilitychange', visibility)
      document.removeEventListener('copy', copy)
      document.removeEventListener('paste', paste)
      document.removeEventListener('keydown', screenshotShortcut)
      document.removeEventListener('keyup', screenshotShortcut)
    }
  }, [path, attempt, ended])
  async function save(final: boolean) {
    if (busy || ended) return
    setConfirming(false)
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
  const leave = () => navigate('/student/exams', { replace: true })
  if (ended) return <Modal open title="Exam terminated" onClose={leave}>
    <p>{ended} You cannot resume this exam.</p><button onClick={leave}>Return to exams</button>
  </Modal>
  if (!attempt) return message ? <p role="alert">{message}</p> : <Skeleton layout="cards" label="Opening exam" />
  const seconds = Math.ceil((Date.parse(attempt.expiresAt) - now) / 1000)
  return <section className="dashboard-panel">
    <h2>{attempt.title}</h2>
    <Modal open={shortcutNotice} title="Screenshot shortcut detected" onClose={() => setShortcutNotice(false)}>
      <p>Screenshot shortcuts are flagged for teacher review. This alert does not count toward your violation limit.</p>
      <button type="button" onClick={() => setShortcutNotice(false)}>Return to exam</button>
    </Modal>
    {attempt.maxViolations && <p>Violations: {violations} of {attempt.maxViolations}. Reaching the limit ends your exam.</p>}
    <Modal open={confirming} title="Submit exam?" onClose={() => setConfirming(false)}>
      <p>You cannot edit your answers after submission.</p>
      <div className="tools"><button className="quiet" onClick={() => setConfirming(false)}>Keep working</button>
        <button disabled={seconds <= 0} onClick={() => save(true)}>Submit answers</button></div>
    </Modal>
    <p>{seconds > 0 ? Math.floor(seconds / 60) + ' min ' + seconds % 60 + ' sec remaining' : 'Time expired'}</p>
    <p>Copy and paste events{attempt.detectTabSwitches ? ' and tab changes' : ''} are recorded. Screenshot shortcuts are flagged for review.</p>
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
      <button onClick={() => setConfirming(true)}>Submit exam</button>
    </fieldset>
    <p role="status">{message}</p>
  </section>
}
