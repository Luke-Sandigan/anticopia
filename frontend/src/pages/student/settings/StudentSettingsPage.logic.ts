import { useEffect, useState, type FormEvent } from 'react'
import { changeCurrentPassword, fetchCurrentUser, updateCurrentUser } from '../../../lib/authApi'

interface Profile { firstName: string; lastName: string; email: string }
const navigation = [
  { label: 'Dashboard', href: '/student/dashboard' },
  { label: 'My classes', href: '/student/classes' },
  { label: 'Exams', href: '/student/exams' },
  { label: 'My grades', href: '/student/grades' },
  { label: 'Exam history', href: '/student/exam-history' },
  { label: 'Settings', href: '/student/settings' },
]

export function useStudentSettingsPageLogic() {
  const [darkMode, setDarkMode] = useState(false)
  const [profile, setProfile] = useState<Profile>({ firstName: '', lastName: '', email: '' })
  const [notifications, setNotifications] = useState({ examUpdatesEmail: true, flaggedEventAlerts: true })
  const [passwords, setPasswords] = useState({ current: '', new: '' })
  const [message, setMessage] = useState('')
  const [deviceMessage, setDeviceMessage] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    void fetchCurrentUser().then((user) => {
      setProfile({ firstName: user.firstName, lastName: user.lastName, email: user.email })
      setNotifications(user.preferences.notifications)
    }).catch((failure: unknown) => {
      setMessage(failure instanceof Error ? failure.message : 'Could not load your profile.')
    }).finally(() => setLoading(false))
  }, [])

  function updateProfile(field: keyof Profile, value: string) {
    setProfile((previous) => ({ ...previous, [field]: value }))
  }

  function updateNotification(field: keyof typeof notifications) {
    const next = { ...notifications, [field]: !notifications[field] }
    setNotifications(next)
    void updateCurrentUser({ preferences: { notifications: next } }).then((user) => {
      setNotifications(user.preferences.notifications)
      setMessage('Notification preferences saved.')
    }).catch((failure: unknown) => {
      setNotifications(notifications)
      setMessage(failure instanceof Error ? failure.message : 'Could not save notification preferences.')
    })
  }

  async function handleSaveProfile(event: FormEvent) {
    event.preventDefault()
    try {
      const user = await updateCurrentUser({ firstName: profile.firstName, lastName: profile.lastName })
      setProfile({ firstName: user.firstName, lastName: user.lastName, email: user.email })
      setMessage('Profile changes saved.')
    } catch (failure) {
      setMessage(failure instanceof Error ? failure.message : 'Could not save your profile.')
    }
  }

  async function handlePasswordUpdate(event: FormEvent) {
    event.preventDefault()
    try {
      await changeCurrentPassword(passwords.current, passwords.new)
      setMessage('Password updated.')
      setPasswords({ current: '', new: '' })
    } catch (failure) {
      setMessage(failure instanceof Error ? failure.message : 'Could not update your password.')
    }
  }

  function handleDeviceCheck() {
    const secure = window.isSecureContext
    const sharing = !!navigator.mediaDevices?.getDisplayMedia
    const camera = !!navigator.mediaDevices?.getUserMedia
    const fullscreen = !!document.documentElement.requestFullscreen
    setDeviceMessage(`Secure connection: ${secure ? 'Available' : 'Not available'} | Screen sharing API: ${sharing ? 'Supported' : 'Not supported'} | Camera API: ${camera ? 'Supported' : 'Not supported'} | Fullscreen API: ${fullscreen ? 'Supported' : 'Not supported'}`)
  }

  return { darkMode, setDarkMode, profile, notifications, passwords, setPasswords, message, setMessage, deviceMessage, navigation, loading, updateProfile, updateNotification, handleSaveProfile, handlePasswordUpdate, handleDeviceCheck }
}
