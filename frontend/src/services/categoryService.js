
import api from '../api/axios'

// Get all categories
export const getCategories = async () => {
  const response = await api.get('/categories')
  return response.data
}
// Admin: Create category
export const createCategory = async (categoryData) => {
  const response = await api.post('/categories', categoryData)
  return response.data
}