import { useEffect, useState } from 'react'
import { fetchCurrentUser, updateCurrentUser } from '../../../lib/authApi'
import type { NotificationPrefs } from '../../../data/teacherSettings'

export function useNotificationPreferencesCardLogic() {
  const [preferences, setPreferences] = useState<NotificationPrefs>({ examUpdatesEmail: true, flaggedEventAlerts: true })
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    void fetchCurrentUser().then((user) => setPreferences(user.preferences.notifications)).catch((failure: unknown) => {
      setNotice(failure instanceof Error ? failure.message : 'Could not load notification preferences.')
    }).finally(() => setLoading(false))
  }, [])

  function updatePreference(key: keyof NotificationPrefs, checked: boolean) {
    const previous = preferences
    const next = { ...preferences, [key]: checked }
    setPreferences(next)
    void updateCurrentUser({ preferences: { notifications: next } }).then((user) => {
      setPreferences(user.preferences.notifications)
      setNotice('Preferences saved.')
    }).catch((failure: unknown) => {
      setPreferences(previous)
      setNotice(failure instanceof Error ? failure.message : 'Could not save notification preferences.')
    })
  }

  return { loading, preferences, notice, updatePreference }
}
