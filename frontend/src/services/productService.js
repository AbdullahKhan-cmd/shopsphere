
import api from '../api/axios'

const buildProductFormData = (productData) => {
  const formData = new FormData()

  Object.entries(productData).forEach(([key, value]) => {
    if (key === 'images') {
      value.forEach((image) => {
        formData.append('images', image)
      })
    } else if (value !== null && value !== undefined) {
      formData.append(key, value)
    }
  })

  return formData
}

export const getProducts = async (params = {}) => {
  const response = await api.get('/products', { params })
  return response.data
}

export const getProductById = async (id) => {
  const response = await api.get(`/products/${id}`)
  return response.data
}

// Admin: Create product with images
export const createProduct = async (productData) => {
  const formData = buildProductFormData(productData)

  const response = await api.post('/products', formData)
  return response.data
}

// Admin: Update product with optional new images
export const updateProduct = async (productId, productData) => {
  const formData = buildProductFormData(productData)

  const response = await api.put(`/products/${productId}`, formData)
  return response.data
}

// Admin: Delete product
export const deleteProduct = async (productId) => {
  const response = await api.delete(`/products/${productId}`)
  return response.data
}
