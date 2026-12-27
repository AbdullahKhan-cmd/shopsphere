
import api from '../api/axios'

const saveAuthData = (data) => {
  if (data.token) {
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    window.dispatchEvent(new Event('authChanged'))
  }
}

// Register
export const registerUser = async (userData) => {
  const response = await api.post('/auth/register', userData)
  return response.data
}

// Verify email OTP
export const verifyEmail = async (verificationData) => {
  const response = await api.post('/auth/verify-email', verificationData)
  return response.data
}

// Resend registration OTP
export const resendOTP = async (email) => {
  const response = await api.post('/auth/resend-otp', { email })
  return response.data
}

// Forgot password
export const forgotPassword = async (email) => {
  const response = await api.post('/auth/forgot-password', { email })
  return response.data
}

// Reset password
export const resetPassword = async (resetData) => {
  const response = await api.post('/auth/reset-password', resetData)
  return response.data
}

// Login
export const loginUser = async (credentials) => {
  const response = await api.post('/auth/login', credentials)
  saveAuthData(response.data)
  return response.data
}

// Logout
export const logoutUser = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  window.dispatchEvent(new Event('authChanged'))
}
