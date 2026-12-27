
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getCart,
  updateCartItem,
  removeFromCart,
} from '../services/cartService'

function Cart() {
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchCart = useCallback(async () => {
    try {
      const data = await getCart()
      setCart(data.cart)
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Please login to view your cart.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    getCart()
      .then((data) => {
        if (active) {
          setCart(data.cart)
          setError('')
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Please login to view your cart.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const handleQuantityChange = async (productId, quantity) => {
    if (quantity < 1) return

    try {
      await updateCartItem(productId, quantity)
      await fetchCart()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update quantity.')
    }
  }

  const handleRemove = async (productId) => {
    try {
      await removeFromCart(productId)
      await fetchCart()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to remove product.')
    }
  }

  if (loading) return <p className="cart-message">Loading cart...</p>

  if (error && !cart) return <p className="cart-message">{error}</p>

  const items = cart?.items || []

  return (
    <section className="cart-page">
      <h1>Shopping Cart</h1>

      {error && <p className="cart-error">{error}</p>}

      {items.length === 0 ? (
        <div className="empty-cart">
          <h2>Your cart is empty</h2>
          <p>Explore our products and add something you love.</p>
          <Link to="/" className="shop-btn">Continue Shopping</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {items.map((item) => {
              const product = item.product
              if (!product) return null

              return (
                <div className="cart-item" key={product._id}>
                  <img
                    src={product.images?.[0]?.url || 'https://placehold.co/120x120?text=Product'}
                    alt={product.name}
                  />

                  <div className="cart-item-info">
                    <h3>{product.name}</h3>
                    <p>Rs. {product.discountPrice ?? product.price}</p>

                    <div className="quantity-controls">
                      <button
                        onClick={() => handleQuantityChange(product._id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        -
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() => handleQuantityChange(product._id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <button
                      className="remove-btn"
                      onClick={() => handleRemove(product._id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>
            <p>
              Total items: {items.reduce((sum, item) => sum + item.quantity, 0)}
            </p>
            <Link to="/checkout" className="shop-btn">
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </section>
  )
}

export default Cart
