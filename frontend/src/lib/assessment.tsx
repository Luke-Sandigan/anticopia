import { Skeleton, type SkeletonLayout } from '../components/shared/Skeleton'
import { useEffect, useState, type ReactNode } from 'react'
import { Modal } from '../components/shared/Modal'
import { NavLink } from 'react-router-dom'
import { DashboardSidebar } from '../components/teacher/DashboardSidebar'
import { authenticatedRequest } from './authApi'

export type Exam = {
  id: string
  title: string
  classCode: string
  status: string
  attemptStatus?: string | null
  maxViolations?: number | null
  questionCount: number
  totalPoints: number
  duration: number
  instructions: string
  availableFrom: string | null
  availableUntil: string | null
  questions: { id: string; question: string; points: number; choices: string[]; type: string }[]
}

export function Page({ title, student, children }: { title: string; student?: boolean; children: ReactNode }) {
  const [dark, setDark] = useState(localStorage.getItem('anticopia-theme') === 'dark')
  function toggle() {
    localStorage.setItem('anticopia-theme', dark ? 'light' : 'dark')
    setDark(!dark)
  }
  return <div className={'teacher-dashboard ' + (dark ? 'theme-dark' : '')}>
    {student ? <aside className="dashboard-sidebar">
      <NavLink className="dashboard-brand" to="/student/dashboard"><img src="/anticopia-logo.png" alt="" />Anticopia</NavLink>
      <nav className="dashboard-nav">{Object.entries({ dashboard: 'Dashboard', classes: 'My classes', exams: 'Exams', grades: 'My grades', 'exam-history': 'Exam history', settings: 'Settings' }).map(([path, label]) =>
        <NavLink key={path} to={'/student/' + path}>{label}</NavLink>)}</nav>
      <div className="dashboard-sidebar-footer"><button onClick={toggle}>{dark ? "Light mode" : "Dark mode"}</button><NavLink to="/signin">Sign out</NavLink></div>
    </aside> : <DashboardSidebar dark={dark} onToggleTheme={toggle} />}
    <main className="dashboard-main assessment"><header className="dashboard-header"><h1>{title}</h1></header>{children}</main>
  </div>
}

export function Resource<T>({ path, children, poll = false, skeleton }: {
  path: string
  children: (data: T, refresh: () => void) => ReactNode
  poll?: boolean
  skeleton?: SkeletonLayout
}) {
  const [result, setResult] = useState<{ path: string; data?: T; error?: string }>()
  const [revision, setRevision] = useState(0)
  function refresh() { setRevision(value => value + 1) }
  useEffect(() => {
    const controller = new AbortController()
    let timer: number | undefined
    async function load() {
      try {
        const data = await authenticatedRequest<T>(path, { signal: controller.signal })
        if (!controller.signal.aborted) setResult({ path, data })
      } catch (error) {
        if (!controller.signal.aborted) setResult({ path, error: String(error) })
      }
      if (poll && !controller.signal.aborted) timer = window.setTimeout(load, 5000)
    }
    void load()
    return () => { controller.abort(); clearTimeout(timer) }
  }, [path, revision, poll])
  if (result?.path !== path) return <Skeleton layout={skeleton} />
  if (result.data === undefined) return <p role="alert">{result.error} <button onClick={refresh}>Retry</button></p>
  return children(result.data, refresh)
}

export function Action<T = unknown>({ afterSave, path, label, method = 'POST', children, body, done, confirm }: {
  path: string
  label: string
  method?: string
  children?: ReactNode
  body?: (fields: FormData) => unknown
  done: () => void
  afterSave?: (result: T, fields: FormData) => Promise<void>
  confirm?: boolean | string
}) {
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [confirmation, setConfirmation] = useState<HTMLFormElement>()
  async function submit(form: HTMLFormElement) {
    setConfirmation(undefined)
    if (pending) return
    setPending(true)
    setMessage('')
    try {
      const fields = new FormData(form)
      const result = await authenticatedRequest<T>(path, { method, body: body ? JSON.stringify(body(fields)) : undefined })
      form.reset()
      if (afterSave) await afterSave(result, fields)
      setMessage(children ? 'Saved.' : '')
      done()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save changes.')
    } finally { setPending(false) }
  }
  return <><form onSubmit={event => {
    event.preventDefault()
    if (confirm) setConfirmation(event.currentTarget)
    else void submit(event.currentTarget)
  }}>
    {children}<button disabled={pending}>{pending ? 'Saving…' : label}</button>
    {message && <span role="status">{message}</span>}
  </form>
  <Modal open={!!confirmation} title={label + '?'} onClose={() => setConfirmation(undefined)}>
    {typeof confirm === 'string' && <p>{confirm}</p>}
    <div className="tools">
      <button type="button" className="quiet" onClick={() => setConfirmation(undefined)}>Cancel</button>
      <button type="button" onClick={() => confirmation && void submit(confirmation)}>{label}</button>
    </div>
  </Modal></>
}

export function Stats({ values }: { values: Record<string, string | number> }) {
  return <div className="dashboard-stats">{Object.entries(values).map(([label, value]) =>
    <article key={label} className="dashboard-stat"><p>{label}</p><strong>{value}</strong></article>)}</div>
}

export function Selection({ classes, children }: { classes?: boolean; children: (id: string) => ReactNode }) {
  const [choice, setChoice] = useState(new URLSearchParams(location.search).get(classes ? 'classId' : 'examId'))
  const key = classes ? 'classes' : 'exams'
  return <Resource<Record<string, { id: string; title?: string; name?: string }[]>> skeleton="field" path={'/' + key}>{data => {
    const items = data[key]
    const id = items.find(item => item.id === choice)?.id ?? items[0]?.id
    if (!id) return <p>No {key} yet.</p>
    return <><select aria-label={classes ? 'Class' : 'Exam'} value={id} onChange={event => setChoice(event.target.value)}>
      {items.map(item => <option key={item.id} value={item.id}>{item.title ?? item.name}</option>)}
    </select><div key={id}>{children(encodeURIComponent(id))}</div></>
  }}</Resource>
}
