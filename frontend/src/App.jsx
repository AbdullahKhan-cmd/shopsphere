
import { useEffect, useState } from 'react'
import {
  Link,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useLocation,
} from 'react-router-dom'

import './App.css'

import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import VerifyEmail from './pages/VerifyEmail'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import ProductDetails from './pages/ProductDetails'
import OrderDetails from './pages/OrderDetails'
import MyOrders from './pages/MyOrders'
import Wishlist from './pages/Wishlist'
import Profile from './pages/Profile'
import AdminDashboard from './pages/AdminDashboard'
import AdminProducts from './pages/AdminProducts'
import AdminOrders from './pages/AdminOrders'
import AdminCategories from './pages/AdminCategories'

import AdminRoute from './components/AdminRoute'
import { logoutUser } from './services/authService'

function App() {
  const navigate = useNavigate()
  const location = useLocation()

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null')
    } catch {
      return null
    }
  })

  useEffect(() => {
    const updateUser = () => {
      try {
        setUser(JSON.parse(localStorage.getItem('user') || 'null'))
      } catch {
        setUser(null)
      }
    }

    window.addEventListener('authChanged', updateUser)

    return () => {
      window.removeEventListener('authChanged', updateUser)
    }
  }, [])

  // Automatically scroll to Products or Categories after navigation
  useEffect(() => {
    if (location.pathname !== '/' || !location.hash) return

    const sectionId = location.hash.substring(1)

    const frameId = window.requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    })

    return () => {
      window.cancelAnimationFrame(frameId)
    }
  }, [location.pathname, location.hash, location.key])

  const handleLogout = () => {
    logoutUser()
    navigate('/login')
  }

  return (
    <>
      <header className="navbar">
        <Link to="/" className="logo">
          ShopSphere
        </Link>

        <nav>
          <Link to="/">Home</Link>
          <Link to="/#products">Products</Link>
          <Link to="/#categories">Categories</Link>

          {user && (
            <>
              <Link to="/profile">My Profile</Link>
              <Link to="/wishlist">Wishlist ♡</Link>
              <Link to="/cart">Cart</Link>
              <Link to="/my-orders">My Orders</Link>
            </>
          )}

          {user?.role === 'admin' && (
            <>
              <Link to="/admin/dashboard">Dashboard</Link>
              <Link to="/admin/products">Admin Panel</Link>
              <Link to="/admin/orders">Manage Orders</Link>
              <Link to="/admin/categories">Manage Categories</Link>
            </>
          )}

          {user ? (
            <button onClick={handleLogout}>Logout</button>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/products/:id" element={<ProductDetails />} />

        <Route
          path="/profile"
          element={user ? <Profile /> : <Navigate to="/login" replace />}
        />

        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/my-orders" element={<MyOrders />} />
        <Route path="/orders/:id" element={<OrderDetails />} />

        <Route element={<AdminRoute />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
          <Route path="/admin/categories" element={<AdminCategories />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
