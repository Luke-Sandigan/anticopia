import { useState } from 'react'
import { Action, Page, Resource, Selection } from '../../../lib/assessment'
import { authenticatedRequest } from '../../../lib/authApi'

type Book = {
  exams: { id: string; title: string }[]
  rows: { student: { id: string; name: string }; average: number | null; grades: Record<string, { id: string; percentage: number } | null> }[]
}

export function GradebookPage() {
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  async function download(path: string) {
    try {
      const file = await authenticatedRequest<Blob>(path + '/export')
      const link = document.createElement('a')
      link.href = URL.createObjectURL(file)
      link.download = 'gradebook.csv'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 1000)
      setError('')
    } catch (failure) { setError(String(failure)) }
  }
  return <Page title="Gradebook"><Selection classes>{id => {
    const path = '/classes/' + id + '/gradebook'
    return <Resource<Book> skeleton="records" path={path}>{(book, refresh) => <section className="dashboard-panel table-scroll">
      <div className="record-row"><h2>{book.rows.length} students · {book.exams.length} exams</h2>
        <input type="search" placeholder="Find a student" aria-label="Find a student" value={search} onChange={event => setSearch(event.target.value)} />
        <button onClick={() => download(path)}>Export CSV</button></div><p role="alert">{error}</p>
      {!book.rows.length && <p>No students enrolled yet.</p>}
      {!book.exams.length && <p>No exams in this class yet.</p>}
      <table><thead><tr><th>Student</th>{book.exams.map(exam => <th key={exam.id}>{exam.title}</th>)}<th>Average</th></tr></thead>
        <tbody>{book.rows.filter(row => row.student.name.toLowerCase().includes(search.trim().toLowerCase())).map(row => <tr key={row.student.id}><td>{row.student.name}</td>
          {book.exams.map(exam => {
            const grade = row.grades[exam.id]
            return <td key={exam.id}>{grade ? <details><summary>{grade.percentage}%</summary>
              <Action key={grade.percentage} label="Override" method="PATCH" confirm="Replace the saved grade?" path={'/gradebook/' + grade.id} done={refresh}
                body={fields => ({ percentage: Number(fields.get('percentage')), reason: fields.get('reason') })}>
                <input required type="number" min="0" max="100" step="any" name="percentage" defaultValue={grade.percentage} />
                <input required name="reason" placeholder="Reason" />
              </Action></details> : '—'}</td>
          })}<td>{row.average === null ? '—' : row.average + '%'}</td></tr>)}</tbody>
      </table>
    </section>}</Resource>
  }}</Selection></Page>
}
