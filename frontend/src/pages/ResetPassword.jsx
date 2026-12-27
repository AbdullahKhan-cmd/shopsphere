
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { resetPassword } from '../services/authService'

function ResetPassword() {
  const navigate = useNavigate()
  const location = useLocation()

  const [formData, setFormData] = useState({
    email: location.state?.email || '',
    otp: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!formData.email) {
      setError('Please enter your email address.')
      return
    }

    if (formData.otp.length !== 6) {
      setError('Please enter the 6-digit reset code.')
      return
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const response = await resetPassword({
        email: formData.email,
        otp: formData.otp,
        newPassword: formData.newPassword,
      })

      setMessage(response.message || 'Password reset successfully.')

      setTimeout(() => {
        navigate('/login', {
          state: {
            email: formData.email,
            message: 'Password reset successfully. Please log in.',
          },
        })
      }, 1500)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to reset password. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="auth-container">
      <form
        className="auth-form"
        onSubmit={handleSubmit}
        autoComplete="off"
      >
        <h1>Reset Password</h1>

        <p>Enter the 6-digit code sent to your email and choose a new password.</p>

        {message && <div className="auth-success">{message}</div>}
        {error && <div className="auth-error">{error}</div>}

        <label>Email Address</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter your email"
          autoComplete="off"
          required
        />

        <label>6-Digit Reset Code</label>
        <input
          type="text"
          name="otp"
          value={formData.otp}
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, '').slice(0, 6)
            setFormData({ ...formData, otp: value })
          }}
          placeholder="Enter reset code"
          inputMode="numeric"
          maxLength={6}
          required
        />

        <label>New Password</label>
        <input
          type="password"
          name="newPassword"
          value={formData.newPassword}
          onChange={handleChange}
          placeholder="Enter new password"
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          required
        />

        <label>Confirm New Password</label>
        <input
          type="password"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
          placeholder="Confirm new password"
          autoComplete="new-password"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Resetting Password...' : 'Reset Password'}
        </button>

        <p className="auth-switch">
          Remember your password? <Link to="/login">Login</Link>
        </p>
      </form>
    </section>
  )
}

export default ResetPassword
