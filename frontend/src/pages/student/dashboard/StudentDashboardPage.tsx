import { Skeleton } from '../../../components/shared/Skeleton'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Page } from '../../../lib/assessment'
import { ClassCards, Records } from '../../../components/student/Records'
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

  return <Page student title={user ? 'Welcome, ' + user.firstName : 'Dashboard'}>
    {error && <p role="alert">{error}</p>}
    {loading ? <Skeleton layout="dashboard" /> : <>
      <Records classCount={classes.length} />
      <div className="record-row"><h2>My classes</h2><Link to="/student/classes">Manage classes</Link></div>
      <ClassCards classes={classes} />
    </>}
  </Page>
}
