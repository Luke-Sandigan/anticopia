import { useEffect, useState } from 'react'
import { apiBaseUrl, authenticatedRequest, authTokenKey, fetchCurrentUser } from '../../lib/authApi'

export function ProfilePhoto() {
  const [revision, setRevision] = useState(0)
  const [source, setSource] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    let url = ''
    async function load() {
      const user = await fetchCurrentUser()
      if (!user.photo) return
      const response = await fetch(apiBaseUrl.replace(/\/api$/, '') + '/' + user.photo, {
        headers: { Authorization: 'Bearer ' + sessionStorage.getItem(authTokenKey) },
        signal: controller.signal,
      })
      if (!response.ok) throw new Error('Could not load profile photo.')
      const blob = await response.blob()
      if (!controller.signal.aborted) {
        url = URL.createObjectURL(blob)
        setSource(url)
      }
    }
    void load().catch(error => { if (!controller.signal.aborted) setMessage(String(error)) })
    return () => { controller.abort(); if (url) URL.revokeObjectURL(url) }
  }, [revision])
  async function upload(file: File) {
    const body = new FormData()
    body.append('photo', file)
    setBusy(true)
    try {
      await authenticatedRequest('/auth/me/photo', { method: 'POST', body })
      setRevision(value => value + 1)
      setMessage('Photo saved.')
    } catch (error) { setMessage(String(error)) }
    finally { setBusy(false) }
  }
  return <div className="profile-photo">
    {source ? <img src={source} alt="Profile" className="size-16 rounded-full object-cover" /> : <span className="photo-placeholder" role="img" aria-label="No profile photo" />}
    <label>Profile photo (PNG or JPEG, up to 2 MB)
      <input disabled={busy} type="file" accept="image/png,image/jpeg" onChange={event => {
        const file = event.target.files?.[0]
        if (file) void upload(file)
        event.target.value = ''
      }} />
    </label>
    <p role="status">{message}</p>
  </div>
}
