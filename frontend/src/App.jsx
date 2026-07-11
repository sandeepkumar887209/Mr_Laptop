import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import { StoreConfigProvider } from './context/StoreConfigContext'
import { ProtectedRoute, AdminRoute, GuestRoute } from './components/AdminRoute'

import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'

// Public pages
import HomePage from './pages/HomePage'
import ProductListPage from './pages/ProductListPage'
import ProductDetailPage from './pages/ProductDetailPage'
import ComparePage from './pages/ComparePage'
import ContactPage from './pages/ContactPage'

// Auth
import LoginPage from './pages/LoginPage'
import AdminLoginPage from './pages/AdminLoginPage'

// Customer-protected pages
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import OrderConfirmationPage from './pages/OrderConfirmationPage'
import WishlistPage from './pages/WishlistPage'
import OrderHistoryPage from './pages/OrderHistoryPage'
import AccountPage from './pages/AccountPage'
import ChatPage from './pages/ChatPage'

// Admin pages
import AdminDashboardPage from './pages/AdminDashboardPage'
import AdminProductsPage from './pages/AdminProductsPage'
import AdminOrdersPage from './pages/AdminOrdersPage'
import AdminCouponsPage from './pages/AdminCouponsPage'
import AdminUsersPage from './pages/AdminUsersPage'
import AdminReviewsPage from './pages/AdminReviewsPage'
import AdminStoreConfigPage from './pages/AdminStoreConfigPage'
import AdminContactMessagesPage from './pages/AdminContactMessagesPage'
import AdminChatPage from './pages/AdminChatPage'

export default function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'placeholder-client-id.apps.googleusercontent.com'

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <AuthProvider>
      <StoreConfigProvider>
        <CartProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">
              <Routes>
                {/* ── Public ───────────────────────────────────────── */}
                <Route path="/" element={<HomePage />} />
                <Route path="/laptops" element={<ProductListPage />} />
                <Route path="/laptops/:slug" element={<ProductDetailPage />} />
                <Route path="/compare" element={<ComparePage />} />
                <Route path="/contact" element={<GuestRoute><ContactPage /></GuestRoute>} />
                <Route path="/orders" element={<OrderHistoryPage />} />
                <Route path="/wishlist" element={<WishlistPage />} />

                {/* ── Auth (guests only) ────────────────────────────── */}
                <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
                <Route path="/admin/login" element={<GuestRoute><AdminLoginPage /></GuestRoute>} />

                {/* ── Customer protected ────────────────────────────── */}
                <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
                <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
                <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
                <Route path="/order-confirmation" element={<ProtectedRoute><OrderConfirmationPage /></ProtectedRoute>} />
                <Route path="/account" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />
                <Route path="/account/:section" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />

                {/* ── Admin protected ──────────────────────────────── */}
                <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
                <Route path="/admin/products" element={<AdminRoute><AdminProductsPage /></AdminRoute>} />
                <Route path="/admin/orders" element={<AdminRoute><AdminOrdersPage /></AdminRoute>} />
                <Route path="/admin/coupons" element={<AdminRoute><AdminCouponsPage /></AdminRoute>} />
                <Route path="/admin/users" element={<AdminRoute><AdminUsersPage /></AdminRoute>} />
                <Route path="/admin/reviews" element={<AdminRoute><AdminReviewsPage /></AdminRoute>} />
                <Route path="/admin/settings" element={<AdminRoute><AdminStoreConfigPage /></AdminRoute>} />
                <Route path="/admin/contact-messages" element={<AdminRoute><AdminContactMessagesPage /></AdminRoute>} />
                <Route path="/admin/chat" element={<AdminRoute><AdminChatPage /></AdminRoute>} />
              </Routes>
            </main>
            <Footer />
          </div>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: { background: '#1e293b', color: '#f8fafc', borderRadius: '12px', padding: '12px 16px', fontSize: '14px', fontFamily: 'Inter, sans-serif' },
              success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
              error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />
        </BrowserRouter>
        </CartProvider>
      </StoreConfigProvider>
      </AuthProvider>
    </GoogleOAuthProvider>
  )
}
