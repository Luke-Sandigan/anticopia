import { Skeleton } from '../../../components/shared/Skeleton'
import { useState } from 'react'
import { Modal } from '../../../components/shared/Modal'
import type { ClassDetails } from '../../../lib/classesApi'
import { useNavigate } from 'react-router-dom'
import { ClassDialog } from '../../../components/teacher/ClassDialog'
import { DashboardSidebar } from '../../../components/teacher/DashboardSidebar'
import { useTeacherClassesPageLogic } from './TeacherClassesPage.logic'

export function TeacherClassesPage() {
  const [archiving, setArchiving] = useState<ClassDetails>()
  const navigate = useNavigate()
  const { classes, dialog, setDialog, editing, dark, notice, error, loading, setNotice, toggleTheme, openCreate, openEdit, saveClass, regenerateCode, archiveClass, openClass, loadClasses } = useTeacherClassesPageLogic(navigate)

  return (
    <div className={`teacher-dashboard ${dark ? 'theme-dark' : ''}`}>
      <DashboardSidebar dark={dark} onToggleTheme={toggleTheme} activePage="Classes" />
      <main className="dashboard-main classes-main">
        <header className="classes-header">
          <div><h1>My classes</h1><p>Create and manage your classes.</p></div>
          <button type="button" className="class-button primary create-class-button" onClick={openCreate}>Create class</button>
        </header>
        {notice && <p className="class-notice" role="status">{notice}<button type="button" onClick={() => setNotice('')} aria-label="Dismiss notification">×</button></p>}
        {error && <div className="class-notice" role="alert">{error}<button type="button" className="class-button secondary" onClick={() => void loadClasses()}>Try again</button></div>}
        {loading ? <Skeleton layout="classes" /> :
        <section className="class-grid" aria-label="Your classes">
          {classes.map((item) => <article className="managed-class-card" key={item.id}>
            <h2>{item.name}</h2>
            <p>{item.section} · {item.subject} · {item.term}</p>
            <div className="class-invite-row"><span className="class-code"><i />{item.joinCode ? `Join code ${item.joinCode}` : 'No join code yet'}</span><button type="button" className="generate-code" onClick={() => void regenerateCode(item.id)}>{item.joinCode ? 'Generate new' : 'Generate join code'}</button></div>
            <div className="class-actions">
              <button type="button" className="class-button primary" onClick={() => openClass(item)}>Open</button>
              <button type="button" className="class-button secondary" onClick={() => openEdit(item)}>Edit</button>
              <button type="button" className="class-button secondary" onClick={() => setArchiving(item)}>Archive</button>
            </div>
          </article>)}
          {classes.length === 0 && <div className="empty-classes"><h2>No active classes</h2><p>Create a class to start sharing exams with your students.</p><button className="class-button primary" type="button" onClick={openCreate}>Create class</button></div>}
        </section>
        }
      </main>
      <Modal open={!!archiving} title="Archive class?" onClose={() => setArchiving(undefined)}>
        <p>{archiving?.name} will be removed from active classes.</p>
        <div className="tools"><button className="quiet" onClick={() => setArchiving(undefined)}>Cancel</button>
          <button onClick={() => { if (archiving) void archiveClass(archiving); setArchiving(undefined) }}>Archive</button></div>
      </Modal>
      {dialog && <ClassDialog mode={dialog} initialClass={editing} onClose={() => setDialog(null)} onSave={saveClass} />}
    </div>
  )
}
