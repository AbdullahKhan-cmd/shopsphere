
import api from '../api/axios'

// Place new order
export const createOrder = async (orderData) => {
  const response = await api.post('/orders', orderData)
  return response.data
}

// Get logged-in user's orders
export const getMyOrders = async () => {
  const response = await api.get('/orders/my-orders')
  return response.data
}

// Get single order
export const getOrderById = async (orderId) => {
  const response = await api.get(`/orders/${orderId}`)
  return response.data
}
// Get all orders (Admin only)
export const getAllOrders = async () => {
  const response = await api.get('/orders')
  return response.data
}
// Admin: Update order status
export const updateOrderStatus = async (orderId, orderStatus) => {
  const response = await api.put(`/orders/${orderId}/status`, {
    orderStatus,
  })

  return response.data
}