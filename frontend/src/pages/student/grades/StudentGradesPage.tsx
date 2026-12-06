import { Page, Resource } from '../../../lib/assessment'

type Grades = { overallAverage: number | null; classes: { classId: string; className: string; grades: { gradeId: string; examTitle: string; percentage: number }[] }[] }

export default function StudentGradesPage() {
  return <Page student title="My grades"><Resource<Grades> path="/student/grades">{data => <>
    <p>{data.overallAverage === null ? 'No released grades.' : 'Overall average ' + data.overallAverage + '%'}</p>
    {data.classes.map(item => <section className="dashboard-panel" key={item.classId}><h2>{item.className}</h2>
      {item.grades.map(grade => <p key={grade.gradeId}>{grade.examTitle} · {grade.percentage}%</p>)}
    </section>)}
  </>}</Resource></Page>
}
