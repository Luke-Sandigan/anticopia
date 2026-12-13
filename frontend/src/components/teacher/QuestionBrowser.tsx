import { useState, type ReactNode } from 'react'
import { Resource } from '../../lib/assessment'

export type Question = {
  id: string; topic: string; text: string; points: number; options: string[]; correctAnswer?: string; type: string
}

export function QuestionBrowser({ children, excluded }: {
  children: (item: Question) => ReactNode
  excluded?: Set<string>
}) {
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [page, setPage] = useState(1)
  const query = new URLSearchParams({ search, page: String(page), limit: '10' })
  if (type) query.set('type', type)
  return <div className="question-browser">
    <div className="tools">
      <input type="search" aria-label="Search questions" placeholder="Search text or topic" maxLength={100}
        value={search} onChange={event => { setSearch(event.target.value); setPage(1) }} />
      <select aria-label="Filter question type" value={type} onChange={event => { setType(event.target.value); setPage(1) }}>
        <option value="">All types</option><option value="multiple_choice">Multiple choice</option>
        <option value="true_false">True / false</option><option value="essay">Essay</option>
      </select>
    </div>
    <Resource<{ questions: Question[]; pagination: { totalPages: number } }> path={'/questions?' + query}>
      {({ questions, pagination }) => <>
        {!questions.length && <p>No matching questions.</p>}
        {questions.map(item => <div key={item.id} className="question-row">
          <small>{item.topic || 'General'} · {item.type.replaceAll('_', ' ')} · {item.points} pts</small>
          {excluded?.has(item.id) ? <p>{item.text} · Already added</p> : children(item)}
        </div>)}
        {(page > 1 || pagination.totalPages > 1) && <div className="tools">
          <button type="button" className="quiet" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page} of {Math.max(page, pagination.totalPages)}</span>
          <button type="button" className="quiet" disabled={page >= pagination.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>}
      </>}
    </Resource>
  </div>
}
