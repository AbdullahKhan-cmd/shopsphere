
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { resendOTP, verifyEmail } from '../services/authService'

function VerifyEmail() {
  const location = useLocation()
  const navigate = useNavigate()

  const [email, setEmail] = useState(location.state?.email || '')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)

  const handleVerify = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    try {
      const response = await verifyEmail({ email, otp })
      setMessage(response.message || 'Email verified successfully.')

      setTimeout(() => {
        navigate('/login', {
          state: {
            email,
            message: 'Email verified! You can now log in.',
          },
        })
      }, 1200)
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed.')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setError('')
    setMessage('')
    setResending(true)

    try {
      const response = await resendOTP(email)
      setMessage(response.message || 'A new OTP has been sent.')
      setOtp('')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to resend OTP.')
    } finally {
      setResending(false)
    }
  }

  return (
    <section className="auth-container">
      <form className="auth-form" onSubmit={handleVerify}>
        <h1>Verify Your Email</h1>

        <p>
          We have sent a 6-digit verification code to your email address.
        </p>

        <div className="auth-success">
          <strong>Didn't receive the email?</strong>
          <p>
            Please check your Inbox and Spam/Junk folder.
            Sometimes verification emails may land in Spam.
          </p>
          <p>
            If you still cannot find the email, click Resend OTP below.
          </p>
        </div>

        {error && <div className="auth-error">{error}</div>}
        {message && <div className="auth-success">{message}</div>}

        <label>Email Address</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your registered email"
          autoComplete="off"
          required
        />

        <label>Verification Code</label>
        <input
          type="text"
          inputMode="numeric"
          maxLength="6"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
          placeholder="Enter 6-digit OTP"
          autoComplete="one-time-code"
          required
        />

        <button type="submit" disabled={loading || otp.length !== 6}>
          {loading ? 'Verifying...' : 'Verify Email'}
        </button>

        <button
          type="button"
          onClick={handleResend}
          disabled={resending || !email}
        >
          {resending ? 'Sending...' : 'Resend OTP'}
        </button>

        <p className="auth-switch">
          Already verified? <Link to="/login">Login</Link>
        </p>
      </form>
    </section>
  )
}

export default VerifyEmail
