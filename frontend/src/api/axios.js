
import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
})

// Automatically attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  // Let the browser set the multipart boundary for FormData
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type']
  } else if (config.data && typeof config.data === 'object') {
    config.headers['Content-Type'] = 'application/json'
  }

  return config
})

export default api
