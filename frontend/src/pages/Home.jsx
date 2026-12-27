
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { addToCart } from '../services/cartService'
import { addToWishlist } from '../services/wishlistService'

const categoryImages = {
  electronics: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&q=85',
  fashion: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&q=85',
  accessories: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=85',
  'home & kitchen': 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=500&q=85',
  'beauty & personal care': 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=500&q=85',
  sports: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=500&q=85',
  books: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&q=85',
  toys: 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=500&q=85',
}

function Home() {
  const navigate = useNavigate()

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cartMessage, setCartMessage] = useState('')
  const [wishlistMessage, setWishlistMessage] = useState('')
  const [addingId, setAddingId] = useState(null)
  const [wishlistAddingId, setWishlistAddingId] = useState(null)

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sort, setSort] = useState('newest')

  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    let active = true

    api.get('/categories')
      .then((response) => {
        if (active) setCategories(response.data.categories || [])
      })
      .catch(() => {
        if (active) setError('Categories load nahi ho sakin.')
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true

    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')

      try {
        const response = await api.get('/products', {
          params: {
            search: search.trim() || undefined,
            category: category || undefined,
            minPrice: minPrice || undefined,
            maxPrice: maxPrice || undefined,
            sort,
            page,
            limit: 12,
          },
        })

        if (active) {
          setProducts(response.data.products || [])
          setTotalPages(response.data.pagination?.totalPages || 1)
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Products load nahi ho sake.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }, 300)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [search, category, minPrice, maxPrice, sort, page])

  const handleAddToCart = async (productId) => {
    setAddingId(productId)
    setCartMessage('')

    try {
      await addToCart(productId, 1)
      setCartMessage('Product successfully added to cart!')
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login')
      } else {
        setCartMessage(err.response?.data?.message || 'Unable to add product to cart.')
      }
    } finally {
      setAddingId(null)
    }
  }

  const handleAddToWishlist = async (productId) => {
    setWishlistAddingId(productId)
    setWishlistMessage('')

    try {
      await addToWishlist(productId)
      setWishlistMessage('♡ Product added to your wishlist!')
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login')
      } else {
        setWishlistMessage(
          err.response?.data?.message || 'Unable to add product to wishlist.'
        )
      }
    } finally {
      setWishlistAddingId(null)
    }
  }

  const handleFilterChange = (setter, value) => {
    setter(value)
    setPage(1)
  }

  const clearFilters = () => {
    setSearch('')
    setCategory('')
    setMinPrice('')
    setMaxPrice('')
    setSort('newest')
    setPage(1)
  }

  const selectCategory = (categoryId) => {
    handleFilterChange(setCategory, categoryId)
    document.getElementById('products')?.scrollIntoView({
      behavior: 'smooth',
    })
  }

  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <p className="tagline">WELCOME TO SHOPSPHERE</p>
          <h1>Discover Products You'll Love.</h1>
          <p>
            Explore quality products, great prices, and a shopping
            experience designed around you.
          </p>
          <a href="#products" className="shop-btn">Shop Now →</a>
        </div>
      </section>

      <section id="categories" className="categories">
        <h2>Shop by Category</h2>
        <p>Explore our popular categories.</p>

        <div className="category-grid">
          {categories.map((item) => {
            const image = categoryImages[item.name.toLowerCase()]

            return (
              <button
                className="category-card"
                key={item._id}
                onClick={() => selectCategory(item._id)}
                style={{
                  backgroundImage: image
                    ? `linear-gradient(0deg, rgba(15, 10, 30, 0.8), rgba(15, 10, 30, 0.02) 75%), url("${image}")`
                    : undefined,
                  backgroundColor: '#eee9ff',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  color: image ? '#ffffff' : '#211936',
                  textShadow: image ? '0 2px 8px rgba(0,0,0,0.5)' : 'none',
                }}
              >
                {item.name}
              </button>
            )
          })}
        </div>
      </section>

      <section className="promo-grid">
        <div className="promo-banner gaming-banner">
          <div>
            <span>LEVEL UP YOUR SETUP</span>
            <h2>Gaming Gear</h2>
            <p>Explore accessories for your gaming experience.</p>
            <button onClick={() => {
              const gaming = categories.find((item) =>
                item.name.toLowerCase().includes('electronic')
              )
              if (gaming) selectCategory(gaming._id)
              else navigate('/#products')
            }}>
              Explore Now →
            </button>
          </div>
        </div>

        <div className="promo-banner fashion-banner">
          <div>
            <span>FRESH LOOKS, GREAT PRICES</span>
            <h2>Fashion Sale</h2>
            <p>Find your next favourite style.</p>
            <button onClick={() => {
              const fashion = categories.find((item) =>
                item.name.toLowerCase().includes('fashion')
              )
              if (fashion) selectCategory(fashion._id)
              else navigate('/#products')
            }}>
              Shop Fashion →
            </button>
          </div>
        </div>
      </section>

      <section id="products" className="products">
        <h2>Featured Products</h2>
        <p>Discover our latest collection.</p>

        <div className="product-filters">
          <input
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={(e) => handleFilterChange(setSearch, e.target.value)}
          />

          <select
            value={category}
            onChange={(e) => handleFilterChange(setCategory, e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Min Price"
            min="0"
            value={minPrice}
            onChange={(e) => handleFilterChange(setMinPrice, e.target.value)}
          />

          <input
            type="number"
            placeholder="Max Price"
            min="0"
            value={maxPrice}
            onChange={(e) => handleFilterChange(setMaxPrice, e.target.value)}
          />

          <select
            value={sort}
            onChange={(e) => handleFilterChange(setSort, e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="priceLow">Price: Low to High</option>
            <option value="priceHigh">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>

          <button type="button" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>

        {error && <p className="auth-error">{error}</p>}
        {cartMessage && <p className="cart-feedback">{cartMessage}</p>}
        {wishlistMessage && <p className="cart-feedback">{wishlistMessage}</p>}

        {loading ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <div className="empty-products">
            No products found. Try different filters.
          </div>
        ) : (
          <div className="product-grid">
            {products.map((product) => (
              <div className="product-card" key={product._id}>
                <div
                  role="link"
                  tabIndex={0}
                  onClick={() => navigate(`/products/${product._id}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') navigate(`/products/${product._id}`)
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <img
                    src={
                      product.images?.[0]?.url ||
                      'https://placehold.co/400x300?text=ShopSphere'
                    }
                    alt={product.name}
                  />

                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                </div>

                <strong>
                  Rs. {product.discountPrice ?? product.price}
                </strong>

                <button
                  className="add-cart-btn"
                  onClick={() => handleAddToCart(product._id)}
                  disabled={addingId === product._id}
                >
                  {addingId === product._id ? 'Adding...' : 'Add to Cart'}
                </button>

                <button
                  type="button"
                  className="add-wishlist-btn"
                  onClick={() => handleAddToWishlist(product._id)}
                  disabled={wishlistAddingId === product._id}
                >
                  {wishlistAddingId === product._id
                    ? 'Adding...'
                    : '♡ Add to Wishlist'}
                </button>
              </div>
            ))}
          </div>
        )}

        {!loading && totalPages > 1 && (
          <div className="pagination">
            <button
              disabled={page === 1}
              onClick={() => setPage((previous) => previous - 1)}
            >
              Previous
            </button>

            <span>Page {page} of {totalPages}</span>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage((previous) => previous + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </main>
  )
}

export default Home
