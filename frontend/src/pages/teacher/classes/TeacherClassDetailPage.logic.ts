import { useEffect, useMemo, useState } from 'react'
import { addRosterStudent, fetchClassDetails, fetchRoster, removeRosterStudent, type ClassDetails, type RosterStudent } from '../../../lib/classesApi'

export type Student = RosterStudent

export function useTeacherClassDetailPageLogic(classId: string | undefined) {
  const [classItem, setClassItem] = useState<ClassDetails>()
  const [roster, setRoster] = useState<Student[]>([])
  const [search, setSearch] = useState('')
  const [showAddStudent, setShowAddStudent] = useState(false)
  const [dark, setDark] = useState(() => window.localStorage.getItem('anticopia-theme') === 'dark')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const visibleRoster = useMemo(() => roster.filter((student) => `${student.name} ${student.id}`.toLowerCase().includes(search.toLowerCase())), [roster, search])

  useEffect(() => {
    if (!classId) {
      setError('Class not found.')
      setLoading(false)
      return
    }
    void Promise.all([fetchClassDetails(classId), fetchRoster(classId)]).then(([classDetails, students]) => {
      setClassItem(classDetails)
      setRoster(students)
      setError('')
    }).catch((failure: unknown) => {
      setError(failure instanceof Error ? failure.message : 'Could not load this class.')
    }).finally(() => setLoading(false))
  }, [classId])

  function toggleTheme() {
    setDark((current) => {
      const next = !current
      window.localStorage.setItem('anticopia-theme', next ? 'dark' : 'light')
      return next
    })
  }

  async function addStudent(identifier: string) {
    if (!classId) return
    try {
      const student = await addRosterStudent(classId, identifier)
      setRoster((current) => [...current, student])
      setNotice(`${student.name} was added to the class roster.`)
      setError('')
      setShowAddStudent(false)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not add this student.')
    }
  }

  async function removeStudent(student: Student) {
    if (!classId) return
    try {
      await removeRosterStudent(classId, student.id)
      setRoster((current) => current.filter((item) => item.id !== student.id))
      setNotice(`${student.name} was removed from the roster.`)
      setError('')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not remove this student.')
    }
  }

  return { classItem, search, setSearch, showAddStudent, setShowAddStudent, dark, notice, error, loading, setNotice, visibleRoster, toggleTheme, addStudent, removeStudent }
}
