import { Skeleton } from '../../../components/shared/Skeleton'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Page } from '../../../lib/assessment'
import { Modal } from '../../../components/shared/Modal'
import { ClassCards, Records } from '../../../components/student/Records'
import { fetchClasses, joinClass, type ClassDetails } from '../../../lib/classesApi'

export function StudentClassesPage() {
  const [classes, setClasses] = useState<ClassDetails[]>([])
  const [joinOpen, setJoinOpen] = useState(false)
  const [joinCode, setJoinCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [joining, setJoining] = useState(false)

  function loadClasses() {
    return fetchClasses().then(items => {
      setClasses(items)
      setError('')
    }).catch((failure: unknown) => {
      setError(failure instanceof Error ? failure.message : 'Could not load your classes.')
    }).finally(() => setLoading(false))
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

  const [params] = useSearchParams()
  const selected = classes.find(item => item.id === params.get('classId'))
  return <Page student title={selected?.name ?? 'My classes'}>
    {error && !joinOpen && <p role="alert">{error}</p>}
    {loading ? <Skeleton layout="classes" /> : selected ? <>
      <div className="record-row"><Link to="/student/classes">← Back to classes</Link>
        <span>{selected.code} · {selected.section} · {selected.term}</span></div>
      <Records classId={selected.id} />
    </> : <>
      <div className="tools"><button onClick={() => setJoinOpen(true)}>Join with code</button></div>
      <ClassCards classes={classes} />
    </>}
    <Modal open={joinOpen} title="Join a class" onClose={() => setJoinOpen(false)}>
      <form onSubmit={submitJoin}>
        <label>Join code<input required value={joinCode} maxLength={12} onChange={event => setJoinCode(event.target.value)} /></label>
        {error && <p role="alert">{error}</p>}
        <div className="tools"><button type="button" className="quiet" onClick={() => setJoinOpen(false)}>Cancel</button>
          <button disabled={joining}>{joining ? 'Joining…' : 'Join class'}</button></div>
      </form>
    </Modal>
  </Page>
}
