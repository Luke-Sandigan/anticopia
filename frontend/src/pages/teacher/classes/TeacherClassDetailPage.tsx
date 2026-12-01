import { Link, useParams } from 'react-router-dom'
import { AddStudentDialog } from '../../../components/teacher/AddStudentDialog'
import { DashboardSidebar } from '../../../components/teacher/DashboardSidebar'
import { useTeacherClassDetailPageLogic } from './TeacherClassDetailPage.logic'

export function TeacherClassDetailPage() {
  const { classId } = useParams()
  const { classItem, search, setSearch, showAddStudent, setShowAddStudent, dark, notice, error, loading, setNotice, visibleRoster, toggleTheme, addStudent, removeStudent } = useTeacherClassDetailPageLogic(classId)

  return <div className={`teacher-dashboard ${dark ? 'theme-dark' : ''}`}>
    <DashboardSidebar dark={dark} onToggleTheme={toggleTheme} activePage="Classes" />
    <main className="dashboard-main class-detail-main">
      <header className="class-detail-header">
        <div><h1>{classItem?.name ?? 'Class'}</h1><p>{classItem ? `${classItem.section} · ${classItem.term} · code ${classItem.code}` : 'Loading class details…'}</p></div>
        <Link to="/teacher/classes" className="class-button secondary back-to-classes">Back to classes</Link>
      </header>
      {notice && <p className="class-notice" role="status">{notice}<button type="button" onClick={() => setNotice('')} aria-label="Dismiss notification">×</button></p>}
      {error && <p className="class-notice" role="alert">{error}</p>}
      {loading ? <p role="status">Loading class roster…</p> : classItem && <>
      <section className="dashboard-panel roster-panel">
        <div className="roster-heading"><h2>Student roster</h2><div className="roster-actions"><button className="class-button primary" type="button" onClick={() => setShowAddStudent(true)}>Add student</button></div></div>
        <label className="roster-search"><span className="sr-only">Search students by name or student ID</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name or student ID" /></label>
        <div className="table-scroll roster-table-scroll"><table className="roster-table"><thead><tr><th>Student</th><th>ID</th><th>Enrollment</th><th>Account</th><th>Performance</th><th><span className="sr-only">Action</span></th></tr></thead>
          <tbody>{visibleRoster.map((student) => <tr key={student.id}>
            <td>{student.name}</td><td>{student.id}</td><td><span className="roster-status enrolled"><i />{student.enrollment}</span></td>
            <td><span className={`roster-status ${student.account === 'Active' ? 'active' : 'unverified'}`}><i />{student.account}</span></td>
            <td><div className="performance-cell"><span className="performance-track"><i style={{ width: `${student.performance}%` }} /></span><span>{student.performance}%</span></div></td>
            <td><button className="class-button secondary remove-student" type="button" onClick={() => removeStudent(student)}>Remove</button></td>
          </tr>)}</tbody>
        </table>{visibleRoster.length === 0 && <p className="no-roster-results">No students match “{search}”.</p>}</div>
      </section>
      </>}
    </main>
    {showAddStudent && <AddStudentDialog onClose={() => setShowAddStudent(false)} onAdd={addStudent} />}
  </div>
}
