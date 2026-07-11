import { useState } from 'react'
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { GoogleLogin } from '@react-oauth/google'
import FacebookLoginModule from 'react-facebook-login/dist/facebook-login-render-props'
const FacebookLogin = FacebookLoginModule.default || FacebookLoginModule
import { FiUser, FiLock, FiMail, FiPhone, FiShield, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi'
import { FaFacebook } from 'react-icons/fa'
import api from '../services/api'
import { setTokens, googleLogin, facebookLogin } from '../services/api'

export default function LoginPage() {
  const [tab, setTab] = useState('login')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loginForm, setLoginForm] = useState({ username: '', password: '' })
  const [regForm, setRegForm] = useState({
    first_name: '', last_name: '', username: '', email: '', phone: '', password: '', password2: ''
  })

  const { loginUser, isAuthenticated, isAdmin, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'

  // Wait for auth to resolve before redirecting
  if (!authLoading && isAuthenticated) {
    if (isAdmin) {
      return <Navigate to="/admin/dashboard" replace />
    } else {
      return <Navigate to={from === '/login' ? '/' : from} replace />
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post('/auth/login/', {
        username: loginForm.username.trim(),
        password: loginForm.password,
      })
      const { access, refresh, user, role } = res.data
      setTokens(access, refresh)
      loginUser(access, refresh, user)
      toast.success(`Welcome back, ${user.first_name || user.username}! 🎉`)
      if (role === 'admin') {
        navigate('/admin/dashboard', { replace: true })
      } else {
        navigate(from === '/login' ? '/' : from, { replace: true })
      }
    } catch (err) {
      const msg = err.response?.data?.detail || 'Invalid credentials. Please check and try again.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    if (regForm.password !== regForm.password2) {
      toast.error('Passwords do not match!')
      return
    }
    setLoading(true)
    try {
      const res = await api.post('/auth/register/', regForm)
      const { access, refresh, user } = res.data
      setTokens(access, refresh)
      loginUser(access, refresh, user)
      toast.success('Account created! Welcome to Mr. Laptop 🎉')
      navigate(from === '/login' ? '/' : from, { replace: true })
    } catch (err) {
      const errors = err.response?.data?.errors || {}
      const msg = Object.values(errors).flat()[0] || err.response?.data?.detail || 'Registration failed.'
      toast.error(typeof msg === 'string' ? msg : 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }
  const handleSocialSuccess = async (resData, provider) => {
    setLoading(true)
    try {
      const { access, refresh, user } = resData
      const role = resData.role || user?.role
      setTokens(access, refresh)
      loginUser(access, refresh, user)
      toast.success(`Welcome to Mr. Laptop, ${user.first_name || user.username}! 🎉`)
      if (role === 'admin') {
        navigate('/admin/dashboard', { replace: true })
      } else {
        navigate(from === '/login' ? '/' : from, { replace: true })
      }
    } catch (err) {
      toast.error(`${provider} login failed.`)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const res = await googleLogin(credentialResponse.credential)
      await handleSocialSuccess(res.data, 'Google')
    } catch (err) {
      toast.error('Google login failed.')
    }
  }

  const handleFacebookResponse = async (response) => {
    if (response.accessToken) {
      try {
        const res = await facebookLogin(response.accessToken)
        await handleSocialSuccess(res.data, 'Facebook')
      } catch (err) {
        toast.error('Facebook login failed.')
      }
    } else {
      toast.error('Facebook login cancelled.')
    }
  }
  if (authLoading) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary-800 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-slate-50">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-800 to-primary-950 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-primary-900/30">
            <FiShield size={28} className="text-white" />
          </div>
          <h1 className="text-3xl font-black text-slate-900">
            {tab === 'login' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            {tab === 'login' ? 'Sign in to your Mr. Laptop account' : 'Join thousands of happy customers'}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex bg-slate-100 rounded-2xl p-1 mb-6">
          <button
            onClick={() => setTab('login')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${tab === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Sign In
          </button>
          <button
            onClick={() => setTab('register')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${tab === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Create Account
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 shadow-xl p-7">
          {tab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4" autoComplete="off">
              <div>
                <label className="text-sm font-bold text-slate-700 mb-1.5 block">Username</label>
                <div className="relative">
                  <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    id="login-username"
                    type="text"
                    required
                    autoFocus
                    autoComplete="off"
                    placeholder="Enter your username"
                    value={loginForm.username}
                    onChange={e => setLoginForm(f => ({ ...f, username: e.target.value }))}
                    className="input-field pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700 mb-1.5 block">Password</label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    id="login-password"
                    type={showPass ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={loginForm.password}
                    onChange={e => setLoginForm(f => ({ ...f, password: e.target.value }))}
                    className="input-field pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                  </button>
                </div>
              </div>


              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3.5 text-base"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </span>
                ) : <>Sign In <FiArrowRight size={16} /></>}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4" autoComplete="off">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1.5 block">First Name</label>
                  <input type="text" placeholder="Rahul" value={regForm.first_name} onChange={e => setRegForm(f => ({ ...f, first_name: e.target.value }))} className="input-field" />
                </div>
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1.5 block">Last Name</label>
                  <input type="text" placeholder="Sharma" value={regForm.last_name} onChange={e => setRegForm(f => ({ ...f, last_name: e.target.value }))} className="input-field" />
                </div>
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700 mb-1.5 block">Username *</label>
                <div className="relative">
                  <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type="text" required placeholder="rahul_sharma" value={regForm.username} onChange={e => setRegForm(f => ({ ...f, username: e.target.value }))} className="input-field pl-10" />
                </div>
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700 mb-1.5 block">Email *</label>
                <div className="relative">
                  <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type="email" required placeholder="rahul@email.com" value={regForm.email} onChange={e => setRegForm(f => ({ ...f, email: e.target.value }))} className="input-field pl-10" />
                </div>
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700 mb-1.5 block">Phone</label>
                <div className="relative">
                  <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type="tel" placeholder="98765 43210" value={regForm.phone} onChange={e => setRegForm(f => ({ ...f, phone: e.target.value }))} className="input-field pl-10" />
                </div>
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700 mb-1.5 block">Password *</label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type={showPass ? 'text' : 'password'} required minLength={6} placeholder="Min 6 characters" value={regForm.password} onChange={e => setRegForm(f => ({ ...f, password: e.target.value }))} className="input-field pl-10 pr-10" />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700 mb-1.5 block">Confirm Password *</label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type="password" required placeholder="Repeat password" value={regForm.password2} onChange={e => setRegForm(f => ({ ...f, password2: e.target.value }))} className="input-field pl-10" />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creating account...
                  </span>
                ) : <>Create Account <FiArrowRight size={16} /></>}
              </button>
            </form>
          )}

          {/* Social Login Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px bg-slate-100 flex-1" />
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Or continue with</span>
            <div className="h-px bg-slate-100 flex-1" />
          </div>

          {/* Social Buttons */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center justify-center">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => toast.error('Google login failed.')}
                theme="outline"
                shape="pill"
                size="large"
                text="continue_with"
                width={200}
              />
            </div>
            <FacebookLogin
              appId={import.meta.env.VITE_FACEBOOK_APP_ID || "1234567890"}
              autoLoad={false}
              callback={handleFacebookResponse}
              render={renderProps => (
                <button
                  type="button"
                  onClick={renderProps.onClick}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-colors text-sm font-semibold text-slate-700 disabled:opacity-50"
                >
                  <FaFacebook className="text-blue-600" /> Facebook
                </button>
              )}
            />
          </div>

          <div className="mt-5 text-center">
            <p className="text-xs text-slate-400">
              By continuing, you agree to our{' '}
              <Link to="/terms" className="text-primary-700 hover:underline">Terms</Link> &amp;{' '}
              <Link to="/privacy" className="text-primary-700 hover:underline">Privacy Policy</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
