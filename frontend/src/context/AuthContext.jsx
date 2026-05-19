import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getMe, logout as apiLogout, setTokens, clearTokens, getAccessToken } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // On mount: check if we have a stored token and fetch user
  useEffect(() => {
    const token = getAccessToken()
    if (!token) {
      setLoading(false)
      return
    }
    getMe()
      .then(res => setUser(res.data))
      .catch(() => { clearTokens(); setUser(null) })
      .finally(() => setLoading(false))
  }, [])

  /** Call this after a successful login or register API response */
  const loginUser = useCallback((access, refresh, userData) => {
    setTokens(access, refresh)
    setUser(userData)
  }, [])

  const logoutUser = useCallback(async () => {
    try {
      const refresh = localStorage.getItem('ml_refresh')
      if (refresh) await apiLogout(refresh)
    } catch { /* ignore */ }
    clearTokens()
    setUser(null)
  }, [])

  const isAuthenticated = !!user
  const isAdmin = !!(user?.role === 'admin' || user?.is_staff)

  return (
    <AuthContext.Provider value={{ user, setUser, loading, loginUser, logoutUser, isAuthenticated, isAdmin }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
