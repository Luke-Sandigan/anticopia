import { useEffect, useState, type FormEvent } from 'react'
import { NavLink } from 'react-router-dom'
import { fetchClasses, joinClass, type ClassDetails } from '../../../lib/classesApi'

export function StudentClassesPage() {
  const [classes, setClasses] = useState<ClassDetails[]>([])
  const [joinOpen, setJoinOpen] = useState(false)
  const [joinCode, setJoinCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [joining, setJoining] = useState(false)

  async function loadClasses() {
    setLoading(true)
    try {
      setClasses(await fetchClasses())
      setError('')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not load your classes.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void loadClasses() }, [])

  async function submitJoin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (joining) return
    setJoining(true)
    try {
      await joinClass(joinCode.trim().toUpperCase())
      setJoinCode('')
      setJoinOpen(false)
      await loadClasses()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not join this class.')
    } finally {
      setJoining(false)
    }
  }

  return (
    <div className="student-layout">
      <aside className="student-sidebar">
        <h2 className="student-logo"><img src="/anticopia-logo.png" alt="" />Anticopia</h2>

        <nav className="student-navigation">
          <NavLink to="/student/dashboard">Dashboard</NavLink>
          <NavLink to="/student/classes" className="student-active">
            My classes
          </NavLink>
          <NavLink to="/student/exam-details">Exams</NavLink>
          <NavLink to="/student/grades">My grades</NavLink>
          <NavLink to="/student/exam-history">Exam history</NavLink>
          <NavLink to="/student/settings">Settings</NavLink>
        </nav>

        <div className="student-sidebar-bottom">
          <span>Light / dark</span>
          <NavLink to="/signin">Sign out</NavLink>
        </div>
      </aside>

      <main className="student-main">
        <header className="student-classes-header">
          <div>
            <h1>My classes</h1>
            <p>Classes you are enrolled in.</p>
          </div>

          <button
            className="student-join-button"
            type="button"
            onClick={() => setJoinOpen(true)}
          >
            Join with code
          </button>
        </header>

        {error && <p role="alert" className="class-notice">{error}</p>}
        {loading ? <p role="status">Loading your classes…</p> : <section className="student-class-grid">
          {classes.map((classItem) => (
            <article className="student-class-card" key={classItem.code}>
              <h3>
                {classItem.code} {classItem.name}
              </h3>

              <p>
                {classItem.section} · {classItem.teacher ? `${classItem.teacher.firstName} ${classItem.teacher.lastName}` : 'Teacher unavailable'}
              </p>

              <button
                className="student-class-view-button"
                type="button"
                disabled
                title="Class details will be connected later"
              >
                View learners
              </button>
            </article>
          ))}
          {classes.length === 0 && <div className="empty-classes"><h2>No classes yet</h2><p>Ask your teacher for a join code, then use “Join with code” to enroll.</p><button className="student-join-button" type="button" onClick={() => setJoinOpen(true)}>Join with code</button></div>}
        </section>
        }
      </main>
      {joinOpen && <div className="class-dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setJoinOpen(false) }}>
        <section className="class-dialog" role="dialog" aria-modal="true" aria-labelledby="join-class-title">
          <h2 id="join-class-title">Join a class</h2>
          <form onSubmit={submitJoin}>
            <label>Join code<input autoFocus required value={joinCode} maxLength={12} onChange={(event) => setJoinCode(event.target.value)} placeholder="ABCDEF123456" /></label>
            <div className="class-dialog-actions"><button type="button" className="class-button secondary" onClick={() => setJoinOpen(false)}>Cancel</button><button type="submit" className="class-button primary" disabled={joining}>{joining ? 'Joining…' : 'Join class'}</button></div>
          </form>
        </section>
      </div>}
    </div>
  )
}
