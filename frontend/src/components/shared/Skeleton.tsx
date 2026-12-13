import './Skeleton.css'

export type SkeletonLayout = 'dashboard' | 'classes' | 'stats' | 'records' | 'cards' | 'rows' | 'settings' | 'form' | 'field'

function Rows({ count = 4 }: { count?: number }) {
  return <div className="sk-rows">{Array.from({ length: count }, (_, index) =>
    <div className="sk-row" key={index}>
      <div><span className="sk-line" /><span className="sk-line sk-short" /></div>
      <span className="sk-pill" />
    </div>)}</div>
}

function Panels({ count = 2 }: { count?: number }) {
  return Array.from({ length: count }, (_, index) =>
    <div className="sk-panel" key={index}>
      <span className="sk-heading" />
      <Rows count={2} />
    </div>)
}

export function Skeleton({ layout = 'rows', label = 'Loading content' }: {
  layout?: SkeletonLayout
  label?: string
}) {
  return <div className="skeleton" role="status" aria-label={label}>
    <div aria-hidden="true" className="sk-body">
      {['dashboard', 'records', 'stats'].includes(layout) && <div className="dashboard-stats">
        {[0, 1, 2, 3].map(index => <div className="sk-panel" key={index}>
          <span className="sk-line" /><span className="sk-number" />
        </div>)}
      </div>}
      {layout === 'dashboard' && <div className="dashboard-top-grid"><Panels /></div>}
      {layout === 'classes' && <div className="tile-grid"><Panels count={3} /></div>}
      {layout === 'records' && <div className="sk-panel"><Rows /></div>}
      {layout === 'cards' && <Panels />}
      {layout === 'rows' && <Rows />}
      {layout === 'settings' && <div className="settings-columns"><Panels /></div>}
      {layout === 'form' && <><span className="sk-heading" /><span className="sk-input" /><span className="sk-input" /><span className="sk-input" /></>}
      {layout === 'field' && <span className="sk-input" />}
    </div>
  </div>
}

export function SessionSkeleton() {
  const dark = localStorage.getItem('anticopia-theme') === 'dark'
  return <div className={'teacher-dashboard skeleton-session' + (dark ? ' theme-dark' : '')}>
    <aside className="dashboard-sidebar" aria-hidden="true">
      <span className="sk-heading" />
      <Rows count={6} />
    </aside>
    <main className="dashboard-main"><span className="sk-heading" />
      <Skeleton layout="dashboard" label="Checking session" />
    </main>
  </div>
}
