import { useEffect, useState } from 'react'
import { fetchCurrentUser, updateCurrentUser } from '../../../lib/authApi'
import type { MonitoringPrefs } from '../../../data/teacherSettings'

export function useMonitoringPreferencesCardLogic() {
  const [preferences, setPreferences] = useState<MonitoringPrefs>({ soundOnAlert: true, groupRepeatedEvents: true })
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    void fetchCurrentUser().then((user) => setPreferences(user.preferences.monitoring)).catch((failure: unknown) => {
      setNotice(failure instanceof Error ? failure.message : 'Could not load monitoring preferences.')
    }).finally(() => setLoading(false))
  }, [])

  function updatePreference(key: keyof MonitoringPrefs, checked: boolean) {
    const previous = preferences
    const next = { ...preferences, [key]: checked }
    setPreferences(next)
    void updateCurrentUser({ preferences: { monitoring: next } }).then((user) => {
      setPreferences(user.preferences.monitoring)
      setNotice('Preferences saved.')
    }).catch((failure: unknown) => {
      setPreferences(previous)
      setNotice(failure instanceof Error ? failure.message : 'Could not save monitoring preferences.')
    })
  }

  return { loading, preferences, notice, updatePreference }
}
