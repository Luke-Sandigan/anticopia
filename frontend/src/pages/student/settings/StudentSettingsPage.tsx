import { Skeleton } from '../../../components/shared/Skeleton'
import { Page } from '../../../lib/assessment'
import { CameraCheck } from '../../../components/student/CameraCheck'
import { ProfilePhoto } from '../../../components/shared/ProfilePhoto'
import { useStudentSettingsPageLogic } from './StudentSettingsPage.logic'

export default function StudentSettingsPage() {
  const { profile, notifications, passwords, setPasswords, message, setMessage, deviceMessage, loading, updateProfile, updateNotification, handleSaveProfile, handlePasswordUpdate, handleDeviceCheck } = useStudentSettingsPageLogic();

  if (loading) return <Page student title="Profile and settings"><Skeleton layout="settings" /></Page>

  return (
    <Page student title="Profile and settings">
      <div className="settings-columns">
        <div className="stack">
          {/* PROFILE */}
          <section className="student-settings-card">
            <h2>Profile</h2>
            <ProfilePhoto />
            <label className="student-settings-field">Student ID
              <input readOnly value={profile.studentId} />
            </label>

            <form onSubmit={handleSaveProfile}>

              <div className="student-settings-field">
                <label htmlFor="firstName">First name</label>
                <input
                  id="firstName"
                  type="text"
                  value={profile.firstName}
                  onChange={(e) =>
                    updateProfile("firstName", e.target.value)
                  }
                  required
                />
              </div>

              <div className="student-settings-field">
                <label htmlFor="lastName">Last name</label>
                <input
                  id="lastName"
                  type="text"
                  value={profile.lastName}
                  onChange={(e) =>
                    updateProfile("lastName", e.target.value)
                  }
                  required
                />
              </div>

              <div className="student-settings-field">
                <label htmlFor="email">School email</label>
                <input
                  id="email"
                  type="email"
                  value={profile.email}
                  readOnly
                  aria-readonly="true"
                  required
                />
              </div>

              <button
                type="submit"
                className="student-settings-primary-button"
              >
                Save changes
              </button>

            </form>
          </section>

          {/* NOTIFICATIONS */}
          <section className="student-settings-card">
            <h2>Notifications</h2>

            <div className="student-settings-checkboxes">

              <label className="student-settings-checkbox">
                <input
                  type="checkbox"
                  checked={notifications.examUpdatesEmail}
                  onChange={() =>
                    updateNotification("examUpdatesEmail")
                  }
                />
                <span>Email me about exam updates</span>
              </label>

              <label className="student-settings-checkbox">
                <input
                  type="checkbox"
                  checked={notifications.flaggedEventAlerts}
                  onChange={() =>
                    updateNotification("flaggedEventAlerts")
                  }
                />
                <span>Alert me about flagged events</span>
              </label>

            </div>
          </section>

        </div>
        <div className="stack">
          {/* CHANGE PASSWORD */}
          <section className="student-settings-card">
            <h2>Change password</h2>

            <form onSubmit={handlePasswordUpdate}>

              <div className="student-settings-field">
                <label htmlFor="currentPassword">
                  Current password
                </label>
                <input
                  id="currentPassword"
                  type="password"
                  value={passwords.current}
                  onChange={(e) =>
                    setPasswords((previous) => ({
                      ...previous,
                      current: e.target.value,
                    }))
                  }
                  autoComplete="current-password"
                  required
                />
              </div>

              <div className="student-settings-field">
                <label htmlFor="newPassword">
                  New password
                </label>
                <input
                  id="newPassword"
                  type="password"
                  value={passwords.new}
                  onChange={(e) =>
                    setPasswords((previous) => ({
                      ...previous,
                      new: e.target.value,
                    }))
                  }
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>

              <button
                type="submit"
                className="student-settings-secondary-button"
              >
                Update password
              </button>

            </form>
          </section>

          {/* DEVICE CHECK */}
          <section className="student-settings-card">
            <h2>Device check</h2>

            <p className="student-settings-description">
              Use a desktop browser, allow screen sharing,
              and keep fullscreen on during exams.
            </p>

            <button
              type="button"
              className="student-settings-secondary-button"
              onClick={handleDeviceCheck}
            >
              Run device check
            </button>

            <CameraCheck />
            {deviceMessage && (
              <div
                className="student-settings-device-result"
                role="status"
              >
                {deviceMessage}
              </div>
            )}

          </section>

        </div>

      </div>
        {/* FEEDBACK MESSAGE */}
        {message && (
          <div
            className="student-settings-message"
            role="status"
          >
            {message}
            <button
              type="button"
              onClick={() => setMessage("")}
              aria-label="Dismiss message"
            >
              ×
            </button>
          </div>
        )}

    </Page>
  );
}
