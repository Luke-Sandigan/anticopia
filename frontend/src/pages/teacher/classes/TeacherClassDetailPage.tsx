import { Skeleton } from '../../../components/shared/Skeleton'
import { useState } from 'react'
import { Modal } from '../../../components/shared/Modal'
import type { RosterStudent } from '../../../lib/classesApi'
import { Resource } from '../../../lib/assessment'
import { Link, useParams } from 'react-router-dom'
import { AddStudentDialog } from '../../../components/teacher/AddStudentDialog'
import { DashboardSidebar } from '../../../components/teacher/DashboardSidebar'
import { useTeacherClassDetailPageLogic } from './TeacherClassDetailPage.logic'

export function TeacherClassDetailPage() {
  const [removing, setRemoving] = useState<RosterStudent>()
  const { classId } = useParams()
  const { averages, rosterCount, classItem, search, setSearch, showAddStudent, setShowAddStudent, dark, notice, error, loading, setNotice, visibleRoster, toggleTheme, addStudent, removeStudent } = useTeacherClassDetailPageLogic(classId)

  return <div className={`teacher-dashboard ${dark ? 'theme-dark' : ''}`}>
    <DashboardSidebar dark={dark} onToggleTheme={toggleTheme} activePage="Classes" />
    <main className="dashboard-main class-detail-main">
      <header className="class-detail-header">
        <div><h1>{classItem?.name ?? 'Class'}</h1><p>{classItem ? `${classItem.section} · ${classItem.term} · code ${classItem.code}` : 'Loading class details…'}</p></div>
        <Link to="/teacher/classes" className="class-button secondary back-to-classes">Back to classes</Link>
      </header>
      {notice && <p className="class-notice" role="status">{notice}<button type="button" onClick={() => setNotice('')} aria-label="Dismiss notification">×</button></p>}
      {error && <p className="class-notice" role="alert">{error}</p>}
      {loading ? <Skeleton layout="records" /> : classItem && <>
      <section className="dashboard-panel">
        <h2>Class overview</h2>
        <Resource<{ summary: { studentCount: number; averageGrade: number | null; openFlagCount: number } }> key={rosterCount} path={'/classes/' + encodeURIComponent(classItem.id) + '/summary'}>
          {({ summary }) => <p>{summary.studentCount} {summary.studentCount === 1 ? 'student' : 'students'} · {summary.openFlagCount} open alerts · Average {summary.averageGrade === null ? '—' : summary.averageGrade.toFixed(2) + '%'}</p>}
        </Resource>
        <Resource<{ exams: { id: string; name: string; status: string }[] }> path={'/classes/' + encodeURIComponent(classItem.id) + '/exams'}>
          {({ exams }) => <>{exams.map(exam => <div className="record-row" key={exam.id}>
            <Link to={(exam.status === 'draft' ? '/teacher/exams' : '/grading') + '?examId=' + encodeURIComponent(exam.id)}>{exam.name}</Link>
            <span className="badge">{exam.status}</span>
          </div>)}</>}
        </Resource>
      </section>
      <section className="dashboard-panel roster-panel">
        <div className="roster-heading"><h2>Student roster</h2><div className="roster-actions"><button className="class-button primary" type="button" onClick={() => setShowAddStudent(true)}>Add student</button></div></div>
        <label className="roster-search"><span className="sr-only">Search students by name or student ID</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name or student ID" /></label>
        <div className="table-scroll roster-table-scroll"><table className="roster-table"><thead><tr><th>Student</th><th>ID</th><th>Enrollment</th><th>Account</th><th>Performance</th><th><span className="sr-only">Action</span></th></tr></thead>
          <tbody>{visibleRoster.map((student) => {
            const average = averages.get(student.id)
            return <tr key={student.id}>
            <td data-label="Student">{student.name}</td><td data-label="ID">{student.id}</td><td data-label="Enrollment"><span className="roster-status enrolled"><i />{student.enrollment}</span></td>
            <td data-label="Account"><span className={`roster-status ${student.account === 'Active' ? 'active' : 'unverified'}`}><i />{student.account}</span></td>
            <td data-label="Performance">{average == null ? '—' : <div className="performance-cell"><span className="performance-track"><i style={{ width: `${average}%` }} /></span><span>{average}%</span></div>}</td>
            <td><button className="class-button secondary remove-student" type="button" onClick={() => setRemoving(student)}>Remove</button></td>
          </tr>})}</tbody>
        </table>{visibleRoster.length === 0 && <p className="no-roster-results">No students match “{search}”.</p>}</div>
      </section>
      </>}
    </main>
    <Modal open={!!removing} title="Remove student?" onClose={() => setRemoving(undefined)}>
      <p>Remove {removing?.name} from {classItem?.name}?</p>
      <div className="tools"><button className="quiet" onClick={() => setRemoving(undefined)}>Cancel</button>
        <button onClick={() => { if (removing) void removeStudent(removing); setRemoving(undefined) }}>Remove</button></div>
    </Modal>
    {showAddStudent && <AddStudentDialog onClose={() => setShowAddStudent(false)} onAdd={addStudent} />}
  </div>
}
