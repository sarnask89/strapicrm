import axios from 'axios'

// Strapi API configuration
const API_URL = import.meta.env.VITE_API_URL || 'http://10.0.222.219:1337'

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
})

// API Token (if needed)
const API_TOKEN = import.meta.env.VITE_API_TOKEN

if (API_TOKEN) {
  api.defaults.headers.common['Authorization'] = `Bearer ${API_TOKEN}`
}

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`📤 API Request: ${config.method?.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => {
    console.error('❌ Request error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`📥 API Response: ${response.status} ${response.config.url}`)
    return response
  },
  (error) => {
    console.error('❌ Response error:', error.response?.status, error.message)
    return Promise.reject(error)
  }
)

// API helper functions
export const fetchAll = async (endpoint, params = {}) => {
  const response = await api.get(endpoint, { params })
  return response.data
}

export const fetchOne = async (endpoint, id) => {
  const response = await api.get(`${endpoint}/${id}`)
  return response.data
}

export const create = async (endpoint, data) => {
  const response = await api.post(endpoint, { data })
  return response.data
}

export const update = async (endpoint, id, data) => {
  const response = await api.put(`${endpoint}/${id}`, { data })
  return response.data
}

export const remove = async (endpoint, id) => {
  const response = await api.delete(`${endpoint}/${id}`)
  return response.data
}

export default api











