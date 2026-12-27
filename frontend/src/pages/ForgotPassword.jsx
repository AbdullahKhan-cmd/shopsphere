
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { forgotPassword } from '../services/authService'

function ForgotPassword() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await forgotPassword(email)

      navigate('/reset-password', {
        state: { email },
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to process your request. Please try again.'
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
        <h1>Forgot Password?</h1>

        <p>
          Enter your registered email address. If an account exists,
          we will send you a password reset code.
        </p>

        {error && <div className="auth-error">{error}</div>}

        <label>Email Address</label>

        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your registered email"
          autoComplete="off"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Sending Code...' : 'Send Reset Code'}
        </button>

        <p className="auth-switch">
          Remember your password? <Link to="/login">Login</Link>
        </p>
      </form>
    </section>
  )
}

export default ForgotPassword
