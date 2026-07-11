import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Spinner from './Spinner'

/** Blocks unauthenticated users — redirects to /login with return path */
export function ProtectedRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="min-h-[60vh] flex items-center justify-center"><Spinner /></div>
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (isAdmin) return <Navigate to="/admin/dashboard" replace />
  return children
}

/** Blocks non-admin users — redirects to /login */
export function AdminRoute({ children }) {
  const { isAdmin, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="min-h-[60vh] flex items-center justify-center"><Spinner /></div>
  if (!isAdmin) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  return children
}

/** Redirect already-logged-in users away from /login */
export function GuestRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth()
  if (loading) return <div className="min-h-[60vh] flex items-center justify-center"><Spinner /></div>
  if (isAuthenticated) return <Navigate to={isAdmin ? '/admin/dashboard' : '/'} replace />
  return children
}
