type DashboardStatCardProps = { label: string; value: string }
export function DashboardStatCard({ label, value }: DashboardStatCardProps) {
  return <article className="dashboard-stat" title={label === 'Awaiting grading' ? 'Submitted exams that still need a final score' : undefined}><p>{label}</p><strong>{value}</strong></article>
}
