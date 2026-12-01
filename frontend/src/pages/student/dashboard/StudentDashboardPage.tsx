import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { fetchCurrentUser, type AuthenticatedUser } from '../../../lib/authApi'
import { fetchClasses, type ClassDetails } from '../../../lib/classesApi'

export function StudentDashboardPage() {
  const [user, setUser] = useState<AuthenticatedUser>()
  const [classes, setClasses] = useState<ClassDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    void Promise.all([fetchCurrentUser(), fetchClasses()]).then(([currentUser, classes]) => {
      setUser(currentUser)
      setClasses(classes)
    }).catch((failure: unknown) => {
      setError(failure instanceof Error ? failure.message : 'Could not load your classes.')
    }).finally(() => setLoading(false))
  }, [])

  return (
    <div className="student-layout">
      <aside className="student-sidebar">
        <h2 className="student-logo"><img src="/anticopia-logo.png" alt="" />Anticopia</h2>

        <nav className="student-navigation">
          <NavLink to="/student/dashboard" className="student-active">
            Dashboard
          </NavLink>
          <NavLink to="/student/classes">My classes</NavLink>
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
        <header className="student-header">
          <h1>{user ? `Welcome, ${user.firstName}` : 'Welcome'}</h1>
          <p>Your enrolled classes at a glance.</p>
        </header>

        <section className="student-panel student-dashboard-classes" aria-labelledby="student-classes-title">
          <h2 id="student-classes-title">My classes</h2>
          {error && <p role="alert">{error}</p>}
          {loading ? <p role="status">Loading your classes…</p> : <div className="student-class-grid">
            {classes.map((classItem) => <article className="student-class-card" key={classItem.id}>
              <h3>{classItem.name}</h3>
              <p>{classItem.code} · {classItem.section}</p>
              <p>{classItem.teacher ? `${classItem.teacher.firstName} ${classItem.teacher.lastName}` : 'Teacher unavailable'}</p>
            </article>)}
            {classes.length === 0 && <div className="empty-classes"><h2>No classes yet</h2><p>Ask your teacher for a join code, then join your first class from My classes.</p><NavLink to="/student/classes" className="student-join-button">Go to My classes</NavLink></div>}
          </div>}
        </section>
      </main>
    </div>
  )
}
