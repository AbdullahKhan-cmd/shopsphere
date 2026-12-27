
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createOrder } from '../services/orderService'

function Checkout() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'Pakistan',
    paymentMethod: 'COD',
  })

  const [error, setError] = useState('')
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
    setLoading(true)

    try {
      const orderData = {
        shippingAddress: {
          fullName: formData.fullName,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          postalCode: formData.postalCode,
          country: formData.country,
        },
        paymentMethod: formData.paymentMethod,
      }

      const response = await createOrder(orderData)
      navigate(`/orders/${response.order._id}`)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to place order.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="checkout-page">
      <form className="checkout-form" onSubmit={handleSubmit}>
        <h1>Checkout</h1>
        <p>Enter your shipping details to place your order.</p>

        {error && <div className="auth-error">{error}</div>}

        <label>Full Name</label>
        <input
          name="fullName"
          value={formData.fullName}
          onChange={handleChange}
          placeholder="Enter full name"
          required
        />

        <label>Phone Number</label>
        <input
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          placeholder="03XXXXXXXXX"
          required
        />

        <label>Address</label>
        <textarea
          name="address"
          value={formData.address}
          onChange={handleChange}
          placeholder="Enter complete address"
          required
        />

        <label>City</label>
        <input
          name="city"
          value={formData.city}
          onChange={handleChange}
          placeholder="Enter city"
          required
        />

        <label>Postal Code</label>
        <input
          name="postalCode"
          value={formData.postalCode}
          onChange={handleChange}
          placeholder="Enter postal code"
          required
        />

        <label>Country</label>
        <input
          name="country"
          value={formData.country}
          onChange={handleChange}
          required
        />

        <label>Payment Method</label>
        <select
          name="paymentMethod"
          value={formData.paymentMethod}
          onChange={handleChange}
        >
          <option value="COD">Cash on Delivery</option>
        </select>

        <button type="submit" disabled={loading}>
          {loading ? 'Placing Order...' : 'Place Order'}
        </button>
      </form>
    </section>
  )
}

export default Checkout
