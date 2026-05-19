import axios from 'axios'

const api = axios.create({
  baseURL: '/api'
})

// ── JWT Token Management ──────────────────────────────────────────────────────
export const getAccessToken = () => localStorage.getItem('ml_access')
export const getRefreshToken = () => localStorage.getItem('ml_refresh')
export const setTokens = (access, refresh) => {
  localStorage.setItem('ml_access', access)
  if (refresh) localStorage.setItem('ml_refresh', refresh)
}
export const clearTokens = () => {
  localStorage.removeItem('ml_access')
  localStorage.removeItem('ml_refresh')
}

// Attach access token to every request
api.interceptors.request.use(config => {
  const token = getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Auto-refresh on 401
api.interceptors.response.use(
  res => res,
  async err => {
    const original = err.config
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true
      const refresh = getRefreshToken()
      if (refresh) {
        try {
          const res = await axios.post('/api/auth/token/refresh/', { refresh })
          setTokens(res.data.access, res.data.refresh)
          original.headers.Authorization = `Bearer ${res.data.access}`
          return api(original)
        } catch {
          clearTokens()
          window.location.href = '/login'
        }
      } else {
        clearTokens()
      }
    }
    return Promise.reject(err)
  }
)

// ── Auth ──────────────────────────────────────────────────────────────────────
export const login = (data) => api.post('/auth/login/', data)
export const register = (data) => api.post('/auth/register/', data)
export const logout = (refresh) => api.post('/auth/logout/', { refresh })
export const getMe = () => api.get('/auth/me/')
export const updateProfile = (data) => api.put('/auth/me/', data)
export const changePassword = (data) => api.post('/auth/change-password/', data)

// ── Addresses ─────────────────────────────────────────────────────────────────
export const getAddresses = () => api.get('/auth/addresses/')
export const createAddress = (data) => api.post('/auth/addresses/', data)
export const updateAddress = (id, data) => api.put(`/auth/addresses/${id}/`, data)
export const deleteAddress = (id) => api.delete(`/auth/addresses/${id}/`)

// ── Store Config ──────────────────────────────────────────────────────────────
export const getStoreConfig = () => api.get('/config/')

// ── Catalog ───────────────────────────────────────────────────────────────────
export const getCategories = () => api.get('/categories/')
export const getProducts = (params) => api.get('/products/', { params })
export const getFeaturedProducts = () => api.get('/products/featured/')
export const getLatestProducts = () => api.get('/products/latest/')
export const getBestDeals = () => api.get('/products/best-deals/')
export const getProductBySlug = (slug) => api.get(`/products/${slug}/`)
export const getSimilarProducts = (slug) => api.get(`/products/${slug}/similar/`)
export const getSearchSuggestions = (q) => api.get('/products/search-suggestions/', { params: { q } })
export const compareProducts = (ids) => api.get('/products/compare/', { params: { ids: ids.join(',') } })

// ── Reviews ───────────────────────────────────────────────────────────────────
export const getProductReviews = (slug) => api.get(`/products/${slug}/reviews/`)
export const createReview = (slug, data) => api.post(`/products/${slug}/reviews/`, data)

// ── Cart & Orders ─────────────────────────────────────────────────────────────
export const applyCoupon = (code, amount) => api.post('/coupons/apply/', { code, order_amount: amount })
export const createOrder = (data) => api.post('/orders/', data)
export const lookupOrders = (email) => api.get('/orders/lookup/', { params: { email } })
export const getMyOrders = () => api.get('/orders/my/')

// ── Wishlist ──────────────────────────────────────────────────────────────────
export const getWishlist = () => api.get('/wishlist/')
export const toggleWishlist = (productId) => api.post('/wishlist/toggle/', { product_id: productId })

// ── Admin — Dashboard ─────────────────────────────────────────────────────────
export const adminGetDashboard = () => api.get('/admin/dashboard/')

// ── Admin — Products ──────────────────────────────────────────────────────────
export const adminGetProducts = (params) => api.get('/admin/products/', { params })
export const adminCreateProduct = (data) => api.post('/admin/products/create/', data)
export const adminUpdateProduct = (id, data) => api.put(`/admin/products/${id}/`, data)
export const adminDeleteProduct = (id) => api.delete(`/admin/products/${id}/`)

// ── Admin — Orders ────────────────────────────────────────────────────────────
export const adminGetOrders = (params) => api.get('/admin/orders/', { params })
export const adminUpdateOrderStatus = (id, status) => api.patch(`/admin/orders/${id}/`, { status })

// ── Admin — Coupons ───────────────────────────────────────────────────────────
export const adminGetCoupons = () => api.get('/admin/coupons/')
export const adminCreateCoupon = (data) => api.post('/admin/coupons/', data)
export const adminDeleteCoupon = (id) => api.delete(`/admin/coupons/${id}/`)

// ── Admin — Users ─────────────────────────────────────────────────────────────
export const adminGetUsers = (params) => api.get('/auth/admin/users/', { params })
export const adminUpdateUser = (id, data) => api.patch(`/auth/admin/users/${id}/`, data)

// ── Admin — Reviews ───────────────────────────────────────────────────────────
export const adminGetReviews = (params) => api.get('/admin/reviews/', { params })
export const adminUpdateReview = (id, data) => api.patch(`/admin/reviews/${id}/`, data)
export const adminDeleteReview = (id) => api.delete(`/admin/reviews/${id}/`)

// ── Admin — Contact Messages ────────────────────────────────────────────────
export const adminGetContactMessages = () => api.get('/admin/contact-messages/')
export const adminUpdateContactMessage = (id, data) => api.patch(`/admin/contact-messages/${id}/`, data)

// ── Contact & Config ─────────────────────────────────────────────────────────
export const submitContactMessage = (data) => api.post('/contact/', data)
export const updateStoreConfig = (data) => api.post('/config/', data, {
  headers: { 'Content-Type': 'multipart/form-data' }
})

export default api
