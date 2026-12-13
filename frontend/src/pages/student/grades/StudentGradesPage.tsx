import { Page, Resource, Stats } from '../../../lib/assessment'

type Grades = { overallAverage: number | null; classes: { classId: string; className: string; grades: { gradeId: string; gradedAt: string; examTitle: string; percentage: number }[] }[] }

export default function StudentGradesPage() {
  return <Page student title="My grades"><Resource<Grades> skeleton="records" path="/student/grades">{data => {
    const grades = data.classes.flatMap(item => item.grades)
    return <>
      <Stats values={{ 'Overall average': data.overallAverage === null ? '—' : data.overallAverage + '%',
        'Released grades': grades.length, 'Highest score': grades.length ? Math.max(...grades.map(g => g.percentage)) + '%' : '—',
        'Graded classes': data.classes.length }} />
      {!grades.length && <p>No released grades yet.</p>}
      {data.classes.map(item => <section className="dashboard-panel" key={item.classId}><h2>{item.className}</h2>
        {item.grades.map(grade => <div className="record-row" key={grade.gradeId}>
          <div>{grade.examTitle}<small>{new Date(grade.gradedAt).toLocaleDateString()}</small></div>
          <strong>{grade.percentage}%</strong>
        </div>)}
      </section>)}
    </>
  }}</Resource></Page>
}
