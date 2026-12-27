
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  UserRound,
  Mail,
  ShieldCheck,
  CalendarDays,
  Save,
  LoaderCircle,
  CheckCircle2,
} from 'lucide-react'
import { getMyProfile, updateMyProfile } from '../services/profileService'
import './Profile.css'

function Profile() {
  const navigate = useNavigate()

  const [profile, setProfile] = useState(null)
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const loadProfile = async () => {
      try {
        const response = await getMyProfile()

        if (active) {
          setProfile(response.user)
          setName(response.user.name || '')
        }
      } catch (err) {
        if (err.response?.status === 401) {
          navigate('/login')
          return
        }

        if (active) {
          setError(err.response?.data?.message || 'Unable to load profile.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [navigate])

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (name.trim().length < 2) {
      setError('Name must contain at least 2 characters.')
      return
    }

    setSaving(true)
    setMessage('')
    setError('')

    try {
      const response = await updateMyProfile({ name: name.trim() })
      const updatedUser = response.user

      setProfile(updatedUser)
      setName(updatedUser.name)

      localStorage.setItem('user', JSON.stringify({
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
      }))

      window.dispatchEvent(new Event('authChanged'))
      setMessage('Your profile has been updated successfully.')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="profile-loading">
        <LoaderCircle className="profile-spinner" size={30} />
        <p>Loading your profile...</p>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="profile-loading">
        <p>{error || 'Profile could not be loaded.'}</p>
        <button onClick={() => navigate('/login')}>Go to Login</button>
      </div>
    )
  }

  return (
    <main className="profile-page">
      <div className="profile-wrapper">
        <div className="profile-page-heading">
          <span>ACCOUNT SETTINGS</span>
          <h1>My Profile</h1>
          <p>Manage your personal information and account details.</p>
        </div>

        <section className="profile-card">
          <div className="profile-heading">
            <div className="profile-avatar">
              {profile.name?.charAt(0).toUpperCase() || 'U'}
            </div>

            <div className="profile-heading-info">
              <span className="profile-eyebrow">SHOPSPHERE ACCOUNT</span>
              <h2>{profile.name}</h2>
              <p>{profile.email}</p>
              <span className="profile-role-badge">
                <ShieldCheck size={14} />
                {profile.role}
              </span>
            </div>
          </div>

          <div className="profile-information">
            <div className="profile-info-item">
              <div className="profile-info-icon">
                <ShieldCheck size={19} />
              </div>
              <div>
                <span>Account Role</span>
                <strong>{profile.role}</strong>
              </div>
            </div>

            <div className="profile-info-item">
              <div className="profile-info-icon">
                <Mail size={19} />
              </div>
              <div>
                <span>Email Address</span>
                <strong>{profile.email}</strong>
              </div>
            </div>

            <div className="profile-info-item">
              <div className="profile-info-icon">
                <CalendarDays size={19} />
              </div>
              <div>
                <span>Member Since</span>
                <strong>
                  {profile.createdAt
                    ? new Date(profile.createdAt).toLocaleDateString('en-PK', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Not available'}
                </strong>
              </div>
            </div>
          </div>

          <form className="profile-form" onSubmit={handleSubmit}>
            <div className="profile-form-heading">
              <div className="profile-form-icon">
                <UserRound size={20} />
              </div>
              <div>
                <h2>Personal Information</h2>
                <p>Update the name associated with your account.</p>
              </div>
            </div>

            <label htmlFor="profile-name">Full Name</label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              minLength={2}
              maxLength={50}
              placeholder="Enter your full name"
              required
            />

            <label htmlFor="profile-email">Email Address</label>
            <input
              id="profile-email"
              type="email"
              value={profile.email}
              disabled
            />
            <small className="profile-field-note">
              Your registered email address cannot be changed here.
            </small>

            <button
              type="submit"
              disabled={saving || name.trim().length < 2}
            >
              {saving ? (
                <>
                  <LoaderCircle size={17} className="profile-spinner" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save Changes
                </>
              )}
            </button>

            {message && (
              <p className="profile-success">
                <CheckCircle2 size={17} />
                {message}
              </p>
            )}

            {error && <p className="profile-error">{error}</p>}
          </form>
        </section>
      </div>
    </main>
  )
}

export default Profile
