import { Navigate, Outlet } from 'react-router-dom'

function AdminRoute() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  if (!localStorage.getItem('token')) {
    return <Navigate to="/login" replace />
  }

  if (!user || user.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default AdminRoute