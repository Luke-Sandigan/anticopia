import { useEffect, useState, type FormEvent } from 'react'
import { fetchCurrentUser, updateCurrentUser } from '../../../lib/authApi'

export type Profile = { firstName: string; lastName: string; email: string }

type ProfileErrors = Partial<Record<keyof Profile, string>>

export function useProfileCardLogic() {
  const [profile, setProfile] = useState<Profile>({ firstName: '', lastName: '', email: '' })
  const [errors, setErrors] = useState<ProfileErrors>({})
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    void fetchCurrentUser().then((user) => {
      setProfile({ firstName: user.firstName, lastName: user.lastName, email: user.email })
    }).catch((failure: unknown) => {
      setNotice(failure instanceof Error ? failure.message : 'Could not load your profile.')
    }).finally(() => setLoading(false))
  }, [])

  function updateField(field: keyof Profile, value: string) {
    setProfile((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setNotice('')
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: ProfileErrors = {}
    if (!profile.firstName.trim()) nextErrors.firstName = 'Enter your first name.'
    if (!profile.lastName.trim()) nextErrors.lastName = 'Enter your last name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())) nextErrors.email = 'Enter a valid school email.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    setSaving(true)
    try {
      const user = await updateCurrentUser(profile)
      setProfile({ firstName: user.firstName, lastName: user.lastName, email: user.email })
      setNotice('Profile updated.')
    } catch (failure) {
      setNotice(failure instanceof Error ? failure.message : 'Could not update your profile.')
    } finally {
      setSaving(false)
    }
  }

  return { loading, profile, errors, notice, saving, updateField, saveProfile }
}
