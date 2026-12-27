
import { useEffect, useState } from 'react'
import {
  getCategories,
  createCategory,
} from '../services/categoryService'

function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    getCategories()
      .then((data) => {
        if (active) setCategories(data.categories || [])
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load categories.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')

    try {
      const response = await createCategory({
        name,
        slug,
        description,
      })

      setCategories((previous) => [
        ...previous,
        response.category,
      ])

      setName('')
      setSlug('')
      setDescription('')
      setMessage('Category created successfully!')
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to create category.'
      )
    }
  }

  return (
    <section className="admin-page">
      <h1>Admin - Category Management</h1>

      {message && <p className="admin-success">{message}</p>}
      {error && <p className="auth-error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <h2>Create New Category</h2>

        <input
          type="text"
          placeholder="Category Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Category Slug (e.g. electronics)"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
          required
        />

        <textarea
          placeholder="Category Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button type="submit">Create Category</button>
      </form>

      <h2>Existing Categories</h2>

      {loading ? (
        <p>Loading categories...</p>
      ) : (
        categories.map((category) => (
          <div className="admin-product-item" key={category._id}>
            <h3>{category.name}</h3>
            <p>{category.description}</p>
            <p>Slug: {category.slug}</p>
          </div>
        ))
      )}
    </section>
  )
}

export default AdminCategories
