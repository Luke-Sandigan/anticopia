import { useEffect, useState, type ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { DashboardSidebar } from '../components/teacher/DashboardSidebar'
import { authenticatedRequest } from './authApi'

export type Exam = {
  id: string
  title: string
  classCode: string
  status: string
  attemptStatus?: string | null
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
      <strong>Anticopia</strong>
      <nav className="dashboard-nav">{Object.entries({ dashboard: 'Dashboard', classes: 'My classes', exams: 'Exams', grades: 'My grades', 'exam-history': 'Exam history', settings: 'Settings' }).map(([path, label]) =>
        <NavLink key={path} to={'/student/' + path}>{label}</NavLink>)}</nav>
      <div className="dashboard-sidebar-footer"><button onClick={toggle}>Light / dark</button><NavLink to="/signin">Sign out</NavLink></div>
    </aside> : <DashboardSidebar dark={dark} onToggleTheme={toggle} />}
    <main className="dashboard-main assessment"><header className="dashboard-header"><h1>{title}</h1></header>{children}</main>
  </div>
}

export function Resource<T>({ path, children, poll = false }: {
  path: string
  children: (data: T, refresh: () => void) => ReactNode
  poll?: boolean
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
      if (poll && !controller.signal.aborted) timer = window.setTimeout(load, 10000)
    }
    void load()
    return () => { controller.abort(); clearTimeout(timer) }
  }, [path, revision, poll])
  if (result?.path !== path) return <p role="status">Loading…</p>
  if (result.data === undefined) return <p role="alert">{result.error} <button onClick={refresh}>Retry</button></p>
  return children(result.data, refresh)
}

export function Action({ path, label, method = 'POST', children, body, done, confirm }: {
  path: string
  label: string
  method?: string
  children?: ReactNode
  body?: (fields: FormData) => unknown
  done: () => void
  confirm?: boolean
}) {
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  return <form onSubmit={async event => {
    event.preventDefault()
    if (pending || (confirm && !window.confirm(label + '?'))) return
    const form = event.currentTarget
    setPending(true)
    setMessage('')
    try {
      await authenticatedRequest(path, { method, body: body ? JSON.stringify(body(new FormData(form))) : undefined })
      form.reset()
      setMessage('Saved.')
      done()
    } catch (error) { setMessage(String(error)) }
    finally { setPending(false) }
  }}>
    {children}<button disabled={pending}>{pending ? 'Saving…' : label}</button>
    {message && <span role="status">{message}</span>}
  </form>
}

export function Selection({ classes, children }: { classes?: boolean; children: (id: string) => ReactNode }) {
  const [choice, setChoice] = useState(new URLSearchParams(location.search).get(classes ? 'classId' : 'examId'))
  const key = classes ? 'classes' : 'exams'
  return <Resource<Record<string, { id: string; title?: string; name?: string }[]>> path={'/' + key}>{data => {
    const items = data[key]
    const id = items.find(item => item.id === choice)?.id ?? items[0]?.id
    if (!id) return <p>No {key} yet.</p>
    return <><select aria-label={classes ? 'Class' : 'Exam'} value={id} onChange={event => setChoice(event.target.value)}>
      {items.map(item => <option key={item.id} value={item.id}>{item.title ?? item.name}</option>)}
    </select><div key={id}>{children(encodeURIComponent(id))}</div></>
  }}</Resource>
}
