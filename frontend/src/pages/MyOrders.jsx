
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyOrders } from '../services/orderService'

function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    getMyOrders()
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

  if (loading) return <p className="cart-message">Loading orders...</p>
  if (error) return <p className="cart-message">{error}</p>

  return (
    <section className="my-orders-page">
      <h1>My Orders</h1>

      {orders.length === 0 ? (
        <div className="empty-cart">
          <h2>No orders yet</h2>
          <p>Your placed orders will appear here.</p>
          <Link to="/" className="shop-btn">Start Shopping</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div className="order-list-card" key={order._id}>
              <div>
                <h3>Order #{order._id.slice(-8)}</h3>
                <p>
                  Date: {new Date(order.createdAt).toLocaleDateString()}
                </p>
                <p>
                  Status: {order.orderStatus || order.status || 'Processing'}
                </p>
                <strong>
                  Rs. {order.totalPrice ?? order.totalAmount ?? 'N/A'}
                </strong>
              </div>

              <Link to={`/orders/${order._id}`} className="shop-btn">
                View Details
              </Link>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default MyOrders
