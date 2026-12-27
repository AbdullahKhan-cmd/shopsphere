
import api from '../api/axios'

// Get cart
export const getCart = async () => {
  const response = await api.get('/cart')
  return response.data
}

// Add product
export const addToCart = async (productId, quantity = 1) => {
  const response = await api.post('/cart/add', {
    productId,
    quantity,
  })
  return response.data
}

// Update product quantity
export const updateCartItem = async (productId, quantity) => {
  const response = await api.put(`/cart/update/${productId}`, {
    quantity,
  })
  return response.data
}

// Remove product
export const removeFromCart = async (productId) => {
  const response = await api.delete(`/cart/remove/${productId}`)
  return response.data
}
