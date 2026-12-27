
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getOrderById } from '../services/orderService'

function OrderDetails() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const isAdmin = user?.role === 'admin'

  useEffect(() => {
    let active = true

    getOrderById(id)
      .then((data) => {
        if (active) setOrder(data.order)
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load order.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  if (loading) return <p className="cart-message">Loading order...</p>
  if (error) return <p className="cart-message">{error}</p>
  if (!order) return <p className="cart-message">Order not found.</p>

  const items = order.orderItems || []

  return (
    <section className="order-page">
      <div className="order-card">
        <h1>Order Details</h1>

        <p className="order-success">
          {isAdmin
            ? 'You are viewing this order as an administrator.'
            : 'Your order has been placed successfully!'}
        </p>

        <div className="order-info">
          <p><strong>Order ID:</strong> {order._id}</p>
          <p><strong>Status:</strong> {order.orderStatus || 'Processing'}</p>
          <p><strong>Payment:</strong> {order.paymentMethod}</p>
          <p><strong>Total:</strong> Rs. {order.totalPrice ?? 'N/A'}</p>
        </div>

        <h2>Shipping Address</h2>

        <div className="shipping-info">
          <p>{order.shippingAddress?.fullName}</p>
          <p>{order.shippingAddress?.phone}</p>
          <p>{order.shippingAddress?.address}</p>
          <p>
            {order.shippingAddress?.city}, {order.shippingAddress?.postalCode}
          </p>
          <p>{order.shippingAddress?.country}</p>
        </div>

        <h2>Ordered Products</h2>

        <div className="order-items">
          {items.map((item, index) => (
            <div className="order-item" key={item._id || index}>
              <div>
                <h3>{item.name || item.product?.name || 'Product'}</h3>
                <p>Quantity: {item.quantity}</p>
              </div>

              <strong>Rs. {item.price * item.quantity}</strong>
            </div>
          ))}
        </div>

        {isAdmin ? (
          <Link to="/admin/orders" className="shop-btn">
            Back to Admin Orders
          </Link>
        ) : (
          <Link to="/" className="shop-btn">
            Continue Shopping
          </Link>
        )}
      </div>
    </section>
  )
}

export default OrderDetails
