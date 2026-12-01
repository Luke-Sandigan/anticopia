import { useEffect, useState } from 'react'
import type { NavigateFunction } from 'react-router-dom'
import { archiveClass as archiveClassRequest, createClass, fetchClasses, regenerateJoinCode as requestJoinCode, updateClass, type ClassDetails, type ClassInput } from '../../../lib/classesApi'

export function useTeacherClassesPageLogic(navigate: NavigateFunction) {
  const [classes, setClasses] = useState<ClassDetails[]>([])
  const [dialog, setDialog] = useState<'create' | 'edit' | null>(null)
  const [editing, setEditing] = useState<ClassDetails | undefined>()
  const [dark, setDark] = useState(() => window.localStorage.getItem('anticopia-theme') === 'dark')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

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

  function toggleTheme() {
    setDark((current) => {
      const next = !current
      window.localStorage.setItem('anticopia-theme', next ? 'dark' : 'light')
      return next
    })
  }

  function openCreate() { setEditing(undefined); setDialog('create') }
  function openEdit(classItem: ClassDetails) { setEditing(classItem); setDialog('edit') }

  async function saveClass(details: ClassInput) {
    try {
      const saved = dialog === 'edit' && editing
        ? await updateClass(editing.id, details)
        : await createClass(details)
      setClasses((current) => dialog === 'edit' ? current.map((item) => item.id === saved.id ? saved : item) : [...current, saved])
      setNotice(dialog === 'edit' ? 'Class details saved.' : 'Class created. Generate a join code to invite students.')
      setError('')
      setDialog(null)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not save this class.')
    }
  }

  async function regenerateCode(id: string) {
    try {
      const joinCode = await requestJoinCode(id)
      setClasses((current) => current.map((item) => item.id === id ? { ...item, joinCode } : item))
      setNotice('New join code generated. Share it with your students.')
      setError('')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not generate a join code.')
    }
  }

  async function archiveClass(item: ClassDetails) {
    try {
      await archiveClassRequest(item.id)
      setClasses((current) => current.filter((classItem) => classItem.id !== item.id))
      setNotice(`${item.name} was archived.`)
      setError('')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not archive this class.')
    }
  }

  function openClass(item: ClassDetails) { navigate(`/teacher/classes/${item.id}`, { state: item }) }

  return { classes, dialog, setDialog, editing, dark, notice, error, loading, setNotice, toggleTheme, openCreate, openEdit, saveClass, regenerateCode, archiveClass, openClass, loadClasses }
}
