
import { useEffect, useState } from 'react'
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../services/productService'
import { getCategories } from '../services/categoryService'

const initialForm = {
  name: '',
  slug: '',
  description: '',
  brand: '',
  category: '',
  price: '',
  discountPrice: '',
  stock: '',
  isFeatured: false,
  isActive: true,
}

function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [formData, setFormData] = useState(initialForm)
  const [selectedImages, setSelectedImages] = useState([])
  const [existingImages, setExistingImages] = useState([])

  useEffect(() => {
    let active = true

    Promise.all([getProducts(), getCategories()])
      .then(([productData, categoryData]) => {
        if (active) {
          setProducts(productData.products || [])
          setCategories(categoryData.categories || [])
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load admin data.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || [])

    setError('')
    setMessage('')

    if (files.length > 5) {
      setError('You can upload a maximum of 5 images.')
      e.target.value = ''
      return
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    const invalidFile = files.find(
      (file) =>
        !allowedTypes.includes(file.type) ||
        file.size > 5 * 1024 * 1024
    )

    if (invalidFile) {
      setError('Only JPG, PNG and WebP images up to 5 MB are allowed.')
      e.target.value = ''
      return
    }

    setSelectedImages(files)
  }

  const removeSelectedImage = (index) => {
    setSelectedImages((previous) =>
      previous.filter((_, i) => i !== index)
    )
  }

  const resetForm = () => {
    setFormData(initialForm)
    setSelectedImages([])
    setExistingImages([])
    setEditingId(null)

    const fileInput = document.getElementById('product-images')
    if (fileInput) fileInput.value = ''
  }

  const handleEdit = (product) => {
    setEditingId(product._id)

    setFormData({
      name: product.name || '',
      slug: product.slug || '',
      description: product.description || '',
      brand: product.brand || '',
      category: product.category?._id || product.category || '',
      price: product.price ?? '',
      discountPrice: product.discountPrice ?? '',
      stock: product.stock ?? '',
      isFeatured: product.isFeatured || false,
      isActive: product.isActive ?? true,
    })

    setExistingImages(product.images || [])
    setSelectedImages([])

    const fileInput = document.getElementById('product-images')
    if (fileInput) fileInput.value = ''

    setError('')
    setMessage('Editing product: ' + product.name)

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setSaving(true)
    setError('')
    setMessage('')

    try {
      const productData = {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
        discountPrice: formData.discountPrice
          ? Number(formData.discountPrice)
          : null,
        images: selectedImages,
      }

      if (editingId) {
        const response = await updateProduct(editingId, productData)

        setProducts((previous) =>
          previous.map((product) =>
            product._id === editingId ? response.product : product
          )
        )

        setMessage('Product updated successfully!')
      } else {
        const response = await createProduct(productData)

        setProducts((previous) => [
          response.product,
          ...previous,
        ])

        setMessage('Product added successfully!')
      }

      resetForm()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save product.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (productId) => {
    const confirmed = window.confirm(
      'Are you sure you want to deactivate this product?'
    )

    if (!confirmed) return

    setError('')
    setMessage('')

    try {
      await deleteProduct(productId)

      setProducts((previous) =>
        previous.filter((product) => product._id !== productId)
      )

      if (editingId === productId) {
        resetForm()
      }

      setMessage('Product deleted successfully!')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete product.')
    }
  }

  return (
    <section className="admin-page">
      <h1>Admin - Product Management</h1>

      {error && <p className="auth-error">{error}</p>}
      {message && <p className="admin-success">{message}</p>}

      <form className="admin-form" onSubmit={handleSubmit}>
        <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>

        <label>Product Name</label>
        <input
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          minLength={3}
        />

        <label>Product Slug</label>
        <input
          name="slug"
          value={formData.slug}
          onChange={handleChange}
          required
          minLength={3}
        />

        <label>Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          required
          minLength={10}
        />

        <label>Brand</label>
        <input
          name="brand"
          value={formData.brand}
          onChange={handleChange}
        />

        <label>Category</label>
        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          required
        >
          <option value="">Select Category</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </select>

        <label>Price (PKR)</label>
        <input
          type="number"
          name="price"
          value={formData.price}
          onChange={handleChange}
          min="0.01"
          step="0.01"
          required
        />

        <label>Discount Price (Optional)</label>
        <input
          type="number"
          name="discountPrice"
          value={formData.discountPrice}
          onChange={handleChange}
          min="0.01"
          step="0.01"
        />

        <label>Stock</label>
        <input
          type="number"
          name="stock"
          value={formData.stock}
          onChange={handleChange}
          min="0"
          step="1"
          required
        />

        <div style={{ margin: '20px 0' }}>
          <label
            htmlFor="product-images"
            style={{
              display: 'block',
              fontWeight: 600,
              marginBottom: 10,
            }}
          >
            Product Images (Maximum 5)
          </label>

          <input
            id="product-images"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleImageChange}
            style={{ width: '100%', padding: 12 }}
          />

          <p style={{ color: '#64748B', fontSize: 13, marginTop: 8 }}>
            JPG, PNG or WebP. Maximum 5 MB per image.
          </p>

          {existingImages.length > 0 && selectedImages.length === 0 && (
            <div style={{ marginTop: 18 }}>
              <p style={{ fontWeight: 600, marginBottom: 10 }}>
                Current Product Images
              </p>

              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 12,
              }}>
                {existingImages.map((image, index) => (
                  <img
                    key={image.publicId || index}
                    src={image.url}
                    alt="Existing product"
                    style={{
                      width: 110,
                      height: 110,
                      objectFit: 'cover',
                      borderRadius: 10,
                      border: '1px solid #E2E8F0',
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {selectedImages.length > 0 && (
            <div style={{ marginTop: 18 }}>
              <p style={{ fontWeight: 600, marginBottom: 10 }}>
                Selected Images
              </p>

              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 12,
              }}>
                {selectedImages.map((image, index) => (
                  <div
                    key={`${image.name}-${index}`}
                    style={{
                      width: 125,
                      position: 'relative',
                    }}
                  >
                    <img
                      src={URL.createObjectURL(image)}
                      alt={image.name}
                      style={{
                        width: 125,
                        height: 110,
                        objectFit: 'cover',
                        borderRadius: 10,
                        border: '1px solid #E2E8F0',
                      }}
                    />

                    <button
                      type="button"
                      onClick={() => removeSelectedImage(index)}
                      style={{
                        width: '100%',
                        marginTop: 5,
                        background: '#DC2626',
                        color: '#FFFFFF',
                        border: 0,
                        padding: '6px',
                        borderRadius: 6,
                        cursor: 'pointer',
                      }}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              {editingId && (
                <p style={{ color: '#64748B', fontSize: 13, marginTop: 10 }}>
                  Saving will replace the current product images.
                </p>
              )}
            </div>
          )}
        </div>

        <label className="admin-checkbox">
          <input
            type="checkbox"
            name="isFeatured"
            checked={formData.isFeatured}
            onChange={handleChange}
          />
          Featured Product
        </label>

        <label className="admin-checkbox">
          <input
            type="checkbox"
            name="isActive"
            checked={formData.isActive}
            onChange={handleChange}
          />
          Active Product
        </label>

        <button type="submit" disabled={saving}>
          {saving
            ? 'Saving...'
            : editingId
              ? 'Update Product'
              : 'Add Product'}
        </button>

        {editingId && (
          <button type="button" onClick={resetForm}>
            Cancel Edit
          </button>
        )}
      </form>

      <div className="admin-product-list">
        <h2>Existing Products</h2>

        {loading ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <p>No products found.</p>
        ) : (
          products.map((product) => (
            <div className="admin-product-item" key={product._id}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
              }}>
                {product.images?.[0]?.url && (
                  <img
                    src={product.images[0].url}
                    alt={product.name}
                    style={{
                      width: 75,
                      height: 75,
                      objectFit: 'cover',
                      borderRadius: 8,
                    }}
                  />
                )}

                <div>
                  <h3>{product.name}</h3>
                  <p>Rs. {product.discountPrice ?? product.price}</p>
                  <p>Stock: {product.stock}</p>
                  <p>Status: {product.isActive ? 'Active' : 'Inactive'}</p>
                </div>
              </div>

              <button type="button" onClick={() => handleEdit(product)}>
                Edit
              </button>

              <button
                type="button"
                onClick={() => handleDelete(product._id)}
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  )
}

export default AdminProducts
