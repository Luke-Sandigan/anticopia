export function studentDashboardStats(classCount?: number) {
  return [
  { label: 'Classes', value: classCount?.toString() ?? '—' },
  { label: 'Upcoming exams', value: '2' },
  { label: 'Pending submissions', value: '0' },
  { label: 'Latest grade', value: '88%' },
]
}

export const studentUpcomingExams = [
  { name: 'Midterm: Data Structures', when: 'Today, 10:00', status: 'Active' },
  { name: 'Quiz 3: SQL Joins', when: 'Oct 22, 14:00', status: 'Scheduled' },
  { name: 'Finals: Intro to Programming', when: 'Dec 10, 09:00', status: 'Draft' },
]
