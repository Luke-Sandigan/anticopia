import { apiBaseUrl, authTokenKey } from './authApi'

export type ClassDetails = {
  id: string
  name: string
  section: string
  subject: string
  term: string
  code: string
  joinCode?: string | null
  teacher?: { id: string; firstName: string; lastName: string; email: string } | null
}

export type ClassInput = Pick<ClassDetails, 'name' | 'section' | 'subject' | 'term'>

export type RosterStudent = {
  id: string
  name: string
  enrollment: 'Enrolled'
  account: 'Active' | 'Not verified'
  performance: number
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = window.sessionStorage.getItem(authTokenKey)
  if (!token) throw new Error('Your session has ended. Please sign in again.')

  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...options?.headers },
    ...options,
  })
  if (!response.ok) {
    const payload = await response.json().catch(() => null) as { error?: string } | null
    throw new Error(payload?.error ?? `Request failed (${response.status})`)
  }
  return response.status === 204 ? undefined as T : response.json() as Promise<T>
}

export async function fetchClasses() {
  return (await request<{ classes: ClassDetails[] }>('/classes')).classes
}

export async function createClass(input: ClassInput) {
  return (await request<{ class: ClassDetails }>('/classes', { method: 'POST', body: JSON.stringify(input) })).class
}

export async function updateClass(classId: string, input: ClassInput) {
  return (await request<{ class: ClassDetails }>(`/classes/${encodeURIComponent(classId)}`, { method: 'PATCH', body: JSON.stringify(input) })).class
}

export async function archiveClass(classId: string) {
  await request<void>(`/classes/${encodeURIComponent(classId)}`, { method: 'DELETE' })
}

export async function regenerateJoinCode(classId: string) {
  return (await request<{ joinCode: string }>(`/classes/${encodeURIComponent(classId)}/join-code/regenerate`, { method: 'POST' })).joinCode
}

export async function joinClass(joinCode: string) {
  return request<{ classId: string }>('/classes/join', { method: 'POST', body: JSON.stringify({ joinCode }) })
}

export async function fetchClassDetails(classId: string) {
  return (await request<{ class: ClassDetails }>(`/classes/${encodeURIComponent(classId)}`)).class
}

export async function fetchRoster(classId: string) {
  return (await request<{ roster: RosterStudent[] }>(`/classes/${encodeURIComponent(classId)}/roster`)).roster
}

export async function addRosterStudent(classId: string, identifier: string) {
  return (await request<{ student: RosterStudent }>(`/classes/${encodeURIComponent(classId)}/roster`, {
    method: 'POST',
    body: JSON.stringify({ identifier }),
  })).student
}

export async function removeRosterStudent(classId: string, studentId: string) {
  await request<void>(`/classes/${encodeURIComponent(classId)}/roster/${encodeURIComponent(studentId)}`, { method: 'DELETE' })
}
