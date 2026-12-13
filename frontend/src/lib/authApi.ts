import type { AccountRole } from '../components/auth/RoleTabs'

export const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5001/api').replace(/\/$/, '')
export const authTokenKey = 'anticopia-auth-token'

export type AuthenticatedUser = {
  id: string
  role: AccountRole
  studentId?: string
  photo?: string | null
  firstName: string
  lastName: string
  email: string
  preferences: {
    notifications: { examUpdatesEmail: boolean; flaggedEventAlerts: boolean }
    monitoring: { soundOnAlert: boolean; groupRepeatedEvents: boolean }
  }
}

type AuthResponse = {
  token: string
  user: AuthenticatedUser
}

async function submitAuth(path: string, fields: FormData, extra?: { role: AccountRole }): Promise<AuthResponse> {
  let response: Response
  try {
    response = await fetch(`${apiBaseUrl}/auth${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...Object.fromEntries(fields), ...extra }),
    })
  } catch {
    throw new Error('Could not connect to the server. Check your connection and try again.')
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => null) as { error?: string; details?: string[] } | null
    throw new Error(payload?.details?.join('. ') || payload?.error || `Request failed (${response.status})`)
  }
  const result = await response.json().catch(() => null) as AuthResponse | null
  if (!result?.token || !['teacher', 'student'].includes(result.user?.role)) {
    throw new Error('The sign-in service returned an unexpected response. Check the configured API URL.')
  }
  return result
}

export function signIn(role: AccountRole, fields: FormData) {
  return submitAuth('/login', fields, { role })
}

export function registerAccount(role: AccountRole, fields: FormData) {
  return submitAuth(`/register/${role}`, fields)
}

export async function authenticatedRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const token = window.sessionStorage.getItem(authTokenKey)
  if (!token) window.location.replace('/signin')
  if (!token) throw new Error('Your session has ended. Please sign in again.')
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers: { ...(options?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...options?.headers, Authorization: `Bearer ${token}` },
  })
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    if (response.status === 401 && body?.error !== 'Current password is incorrect' && sessionStorage.getItem(authTokenKey) === token) {
      sessionStorage.removeItem(authTokenKey)
      window.location.replace('/signin')
    }
    throw new Error(body?.error || 'Request failed')
  }
  if (response.status === 204) return undefined as T
  if (response.headers.get('content-type')?.includes('text/csv')) return response.blob() as Promise<T>
  const data = await response.json()
  if (data?.pagination?.page === 1 && data.pagination.totalPages > 1 && !/[?&]page=/.test(path)) {
    const key = Object.keys(data).find(field => Array.isArray(data[field]))
    if (key) {
      for (let page = 2; page <= data.pagination.totalPages; page++) {
        const next = await authenticatedRequest<Record<string, unknown[]>>(path + (path.includes('?') ? '&' : '?') + 'page=' + page, options)
        data[key].push(...next[key])
      }
    }
  }
  return data as T
}

export async function fetchCurrentUser() {
  return (await authenticatedRequest<{ user: AuthenticatedUser }>('/me')).user
}

type PreferenceUpdates = {
  notifications?: Partial<AuthenticatedUser['preferences']['notifications']>
  monitoring?: Partial<AuthenticatedUser['preferences']['monitoring']>
}

export async function updateCurrentUser(input: Partial<Pick<AuthenticatedUser, 'firstName' | 'lastName' | 'email'>> & { preferences?: PreferenceUpdates }) {
  return (await authenticatedRequest<{ user: AuthenticatedUser }>('/me', { method: 'PATCH', body: JSON.stringify(input) })).user
}

export async function changeCurrentPassword(currentPassword: string, newPassword: string) {
  await authenticatedRequest<{ message: string }>('/me/change-password', { method: 'POST', body: JSON.stringify({ currentPassword, newPassword }) })
}
