
import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { getProductById } from '../services/productService'
import { addToCart } from '../services/cartService'
import { addToWishlist } from '../services/wishlistService'
import { getProductReviews, createReview } from '../services/reviewService'
import './ProductDetails.css'

function ProductDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [wishlistAdding, setWishlistAdding] = useState(false)
  const [reviewLoading, setReviewLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [wishlistMessage, setWishlistMessage] = useState('')
  const [reviewMessage, setReviewMessage] = useState('')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  useEffect(() => {
    let active = true

    setLoading(true)
    setError('')
    setSelectedImage(0)
    setQuantity(1)

    Promise.all([
      getProductById(id),
      getProductReviews(id),
    ])
      .then(([productResponse, reviewResponse]) => {
        if (active) {
          setProduct(productResponse.product)
          setReviews(reviewResponse.reviews || [])
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load product details.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  const handleAddToCart = async () => {
    setAdding(true)
    setMessage('')

    try {
      await addToCart(id, quantity)
      setMessage('Product successfully added to your cart!')
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login')
      } else {
        setMessage(err.response?.data?.message || 'Unable to add product.')
      }
    } finally {
      setAdding(false)
    }
  }

  const handleAddToWishlist = async () => {
    setWishlistAdding(true)
    setWishlistMessage('')

    try {
      await addToWishlist(id)
      setWishlistMessage('Product successfully added to your wishlist!')
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login')
      } else if (err.response?.status === 409) {
        setWishlistMessage('This product is already in your wishlist.')
      } else {
        setWishlistMessage(
          err.response?.data?.message || 'Unable to add product to wishlist.'
        )
      }
    } finally {
      setWishlistAdding(false)
    }
  }

  const handleSubmitReview = async (event) => {
    event.preventDefault()
    setReviewLoading(true)
    setReviewMessage('')

    try {
      await createReview(id, { rating, comment })

      const response = await getProductReviews(id)
      setReviews(response.reviews || [])

      const productResponse = await getProductById(id)
      setProduct(productResponse.product)

      setComment('')
      setRating(5)
      setReviewMessage('Your review has been submitted successfully!')
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login')
      } else {
        setReviewMessage(
          err.response?.data?.message || 'Unable to submit your review.'
        )
      }
    } finally {
      setReviewLoading(false)
    }
  }

  if (loading) {
    return <div className="details-loading">Loading product details...</div>
  }

  if (error || !product) {
    return (
      <div className="details-error">
        <h2>Product Not Found</h2>
        <p>{error || 'This product is unavailable.'}</p>
        <Link to="/">Back to Shop</Link>
      </div>
    )
  }

  const images = product.images?.length
    ? product.images
    : [{ url: 'https://placehold.co/600x600?text=ShopSphere' }]

  const outOfStock = product.stock < 1
  const displayPrice = product.discountPrice ?? product.price

  return (
    <main className="details-page">
      <div className="details-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>{product.name}</span>
      </div>

      <section className="details-layout">
        <div className="details-gallery">
          <div className="details-main-image">
            <img
              src={images[selectedImage]?.url || images[0].url}
              alt={product.name}
            />
          </div>

          {images.length > 1 && (
            <div className="details-thumbnails">
              {images.map((image, index) => (
                <button
                  type="button"
                  key={image.publicId || image.url || index}
                  className={selectedImage === index ? 'active' : ''}
                  onClick={() => setSelectedImage(index)}
                  aria-label={`View product image ${index + 1}`}
                  aria-pressed={selectedImage === index}
                >
                  <img
                    src={image.url}
                    alt={`${product.name} ${index + 1}`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="details-information">
          <span className="details-label">SHOPSPHERE COLLECTION</span>

          <h1>{product.name}</h1>

          <div className="details-rating">
            <span>★</span>
            <strong>{product.averageRating || 'New'}</strong>
            <span>({product.numReviews || 0} reviews)</span>
          </div>

          <p className="details-description">{product.description}</p>

          <div className="details-price">
            <strong>Rs. {displayPrice?.toLocaleString('en-PK')}</strong>

            {product.discountPrice && (
              <del>Rs. {product.price?.toLocaleString('en-PK')}</del>
            )}
          </div>

          <div className={outOfStock ? 'details-stock out' : 'details-stock'}>
            <span className="stock-dot"></span>
            {outOfStock ? 'Out of Stock' : `${product.stock} items available`}
          </div>

          <div className="details-meta">
            <p><strong>Brand:</strong> {product.brand || 'ShopSphere'}</p>
            <p>
              <strong>Category:</strong>{' '}
              {product.category?.name || 'General'}
            </p>
          </div>

          <div className="details-purchase">
            <div className="details-quantity">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1 || outOfStock}
              >
                −
              </button>

              <span>{quantity}</span>

              <button
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                disabled={quantity >= product.stock || outOfStock}
              >
                +
              </button>
            </div>

            <button
              className="details-cart-button"
              onClick={handleAddToCart}
              disabled={adding || outOfStock}
            >
              {adding ? 'Adding to Cart...' : 'Add to Cart'}
            </button>
          </div>

          <button
            className="add-wishlist-btn"
            onClick={handleAddToWishlist}
            disabled={wishlistAdding}
          >
            {wishlistAdding ? 'Adding to Wishlist...' : '♡ Add to Wishlist'}
          </button>

          {message && <p className="details-message">{message}</p>}
          {wishlistMessage && (
            <p className="details-message">{wishlistMessage}</p>
          )}

          <div className="details-benefits">
            <p>✓ Secure shopping experience</p>
            <p>✓ Cash on Delivery available</p>
            <p>✓ Quality products from ShopSphere</p>
          </div>
        </div>
      </section>

      <section className="product-reviews">
        <div className="reviews-heading">
          <span className="details-label">CUSTOMER FEEDBACK</span>
          <h2>Customer Reviews</h2>
          <p>
            {product.averageRating
              ? `${product.averageRating} out of 5 stars`
              : 'No ratings yet'}{' '}
            · {product.numReviews || 0} reviews
          </p>
        </div>

        <div className="reviews-list">
          {reviews.length === 0 ? (
            <p className="no-reviews">
              No reviews yet. Be the first to review this product!
            </p>
          ) : (
            reviews.map((review) => (
              <article className="review-card" key={review._id}>
                <div className="review-card-header">
                  <strong>{review.user?.name || 'Customer'}</strong>
                  <span>
                    {'★'.repeat(review.rating)}
                    {'☆'.repeat(5 - review.rating)}
                  </span>
                </div>
                <p>{review.comment}</p>
                <small>
                  {new Date(review.createdAt).toLocaleDateString('en-PK')}
                </small>
              </article>
            ))
          )}
        </div>

        <div className="review-form-container">
          <h3>Write a Review</h3>
          <p className="review-hint">
            Only customers who have received this product can submit a review.
          </p>

          <form className="review-form" onSubmit={handleSubmitReview}>
            <label>Your Rating</label>

            <div className="review-star-selector">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  className={star <= rating ? 'selected' : ''}
                  onClick={() => setRating(star)}
                  aria-label={`${star} star${star > 1 ? 's' : ''}`}
                >
                  ★
                </button>
              ))}
            </div>

            <label htmlFor="review-comment">Your Review</label>
            <textarea
              id="review-comment"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Share your experience with this product..."
              minLength={5}
              maxLength={1000}
              rows={5}
              required
            />

            <button
              type="submit"
              disabled={reviewLoading || comment.trim().length < 5}
            >
              {reviewLoading ? 'Submitting...' : 'Submit Review'}
            </button>

            {reviewMessage && (
              <p className="review-message">{reviewMessage}</p>
            )}
          </form>
        </div>
      </section>
    </main>
  )
}

export default ProductDetails
