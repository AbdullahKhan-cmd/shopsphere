
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getWishlist, removeFromWishlist } from '../services/wishlistService'
import './Wishlist.css'

function Wishlist() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [removingId, setRemovingId] = useState('')

  useEffect(() => {
    let isMounted = true

    const fetchWishlist = async () => {
      try {
        const data = await getWishlist()

        if (isMounted) {
          setProducts(data.wishlist?.products || [])
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message || 'Unable to load wishlist.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchWishlist()

    return () => {
      isMounted = false
    }
  }, [])

  const handleRemove = async (productId) => {
    try {
      setRemovingId(productId)
      setError('')

      await removeFromWishlist(productId)

      setProducts((current) =>
        current.filter((product) => product._id !== productId)
      )
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to remove product.')
    } finally {
      setRemovingId('')
    }
  }

  if (loading) {
    return <div className="wishlist-status">Loading wishlist...</div>
  }

  return (
    <main className="wishlist-page">
      <div className="wishlist-heading">
        <div>
          <span className="wishlist-eyebrow">YOUR COLLECTION</span>
          <h1>My Wishlist</h1>
          <p>Your favorite products, all in one place.</p>
        </div>

        <span className="wishlist-count">
          {products.length} {products.length === 1 ? 'Item' : 'Items'}
        </span>
      </div>

      {error && <div className="wishlist-error">{error}</div>}

      {products.length === 0 ? (
        <div className="wishlist-empty">
          <div className="wishlist-empty-icon">♡</div>
          <h2>Your wishlist is empty</h2>
          <p>Save products you love and find them here later.</p>
          <Link to="/" className="wishlist-shop-btn">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="wishlist-grid">
          {products.map((product) => (
            <article className="wishlist-card" key={product._id}>
              <Link
                to={`/products/${product._id}`}
                className="wishlist-image-link"
              >
                <img
                  src={
                    product.images?.[0]?.url ||
                    product.images?.[0] ||
                    'https://placehold.co/500x500?text=ShopSphere'
                  }
                  alt={product.name}
                />
              </Link>

              <div className="wishlist-card-content">
                <Link
                  to={`/products/${product._id}`}
                  className="wishlist-product-name"
                >
                  {product.name}
                </Link>

                <div className="wishlist-price">
                  Rs. {Number(
                    product.discountPrice || product.price
                  ).toLocaleString('en-PK')}
                </div>

                <div className="wishlist-actions">
                  <Link
                    to={`/products/${product._id}`}
                    className="wishlist-view-btn"
                  >
                    View Product
                  </Link>

                  <button
                    type="button"
                    className="wishlist-remove-btn"
                    onClick={() => handleRemove(product._id)}
                    disabled={removingId === product._id}
                  >
                    {removingId === product._id ? 'Removing...' : 'Remove'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default Wishlist
