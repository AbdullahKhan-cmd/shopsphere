
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getAllOrders,
  updateOrderStatus,
} from '../services/orderService'

function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const statuses = [
    'Processing',
    'Confirmed',
    'Shipped',
    'Delivered',
    'Cancelled',
  ]

  useEffect(() => {
    let active = true

    getAllOrders()
      .then((data) => {
        if (active) setOrders(data.orders || [])
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load orders.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const handleStatusChange = async (orderId, orderStatus) => {
    setUpdatingId(orderId)
    setError('')
    setMessage('')

    try {
      const response = await updateOrderStatus(orderId, orderStatus)

      setOrders((previous) =>
        previous.map((order) =>
          order._id === orderId ? response.order : order
        )
      )

      setMessage('Order status updated successfully!')
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to update order status.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <section className="admin-page">
      <h1>Admin - Order Management</h1>

      {message && <p className="admin-success">{message}</p>}
      {error && <p className="auth-error">{error}</p>}

      {loading && <p>Loading orders...</p>}

      {!loading && !error && orders.length === 0 && (
        <p>No orders found.</p>
      )}

      {!loading && orders.map((order) => (
        <div className="admin-product-item" key={order._id}>
          <h3>Order #{order._id}</h3>

          <p>Customer: {order.user?.name || 'Unknown'}</p>
          <p>Email: {order.user?.email || 'N/A'}</p>
          <p>Total: Rs. {order.totalPrice}</p>
          <p>Payment: {order.paymentMethod}</p>
          <p>Payment Status: {order.paymentStatus}</p>
          <p>Current Status: {order.orderStatus}</p>

          <label>Update Order Status</label>

          <select
            value={order.orderStatus}
            disabled={updatingId === order._id}
            onChange={(e) =>
              handleStatusChange(order._id, e.target.value)
            }
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          {updatingId === order._id && <p>Updating...</p>}

          <Link to={`/orders/${order._id}`}>
            View Order Details
          </Link>
        </div>
      ))}
    </section>
  )
}

export default AdminOrders
