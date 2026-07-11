import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, NavLink } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { getSearchSuggestions } from '../services/api'
import { useStoreConfig } from '../context/StoreConfigContext'
import toast from 'react-hot-toast'
import {
  FiShoppingCart, FiMenu, FiX, FiSearch, FiHeart,
  FiPackage, FiChevronRight, FiUser, FiLogOut,
  FiSettings, FiGrid, FiBox, FiTag, FiTrendingUp,
  FiUsers, FiStar, FiChevronDown, FiMessageSquare, FiMail
} from 'react-icons/fi'

function formatPrice(p) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p)
}

export default function Navbar() {
  const { totalItems } = useCart()
  const { user, isAuthenticated, isAdmin, logoutUser } = useAuth()
  const navigate = useNavigate()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [scrolled, setScrolled] = useState(false)
  const storeConfig = useStoreConfig()

  const searchRef = useRef(null)
  const profileRef = useRef(null)
  const timerRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSuggestions([])
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const handleSearchInput = (val) => {
    setQuery(val)
    clearTimeout(timerRef.current)
    if (val.trim().length < 2) { setSuggestions([]); return }
    timerRef.current = setTimeout(async () => {
      try {
        const res = await getSearchSuggestions(val.trim())
        setSuggestions(res.data || [])
      } catch { setSuggestions([]) }
    }, 300)
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (query.trim()) {
      navigate(`/laptops?search=${encodeURIComponent(query.trim())}`)
      setQuery(''); setSuggestions([]); setSearchOpen(false)
    }
  }

  const handleLogout = async () => {
    await logoutUser()
    setProfileOpen(false)
    toast.success('Logged out successfully')
    navigate('/')
  }

  const shopNavLinks = [
    { to: '/', label: 'Home' },
    { to: '/laptops', label: 'Laptops' },
    { to: '/compare', label: 'Compare' },
    ...(!isAuthenticated ? [{ to: '/contact', label: 'Contact' }] : []),
  ]

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-primary-950/95 backdrop-blur-xl shadow-sm border-b border-primary-800' : 'bg-primary-900 border-b border-primary-800'}`}>
      <div className="container-pad">
        <div className="flex items-center justify-between h-16 gap-4">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            {storeConfig?.logo ? (
              <img src={storeConfig.logo} alt={storeConfig?.name || 'Mr. Laptop'} className="h-14 w-auto object-contain" />
            ) : (
              <div className="w-14 h-14 bg-gradient-to-br from-primary-800 to-primary-600 rounded-xl flex items-center justify-center shadow-md">
                <span className="text-white font-black text-lg">ML</span>
              </div>
            )}
            <span className="text-2xl font-black tracking-tight text-white hidden sm:block">
              {storeConfig?.name || <span>Mr<span className="text-accent-400">.</span> Laptop</span>}
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 flex-1">
            {shopNavLinks.map(l => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 text-sm font-medium rounded-lg transition-colors ${isActive ? 'text-white bg-primary-800' : 'text-primary-100 hover:text-white hover:bg-primary-800'}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1">
            {/* Search */}
            <div className="relative" ref={searchRef}>
              <button onClick={() => setSearchOpen(!searchOpen)} className="p-2.5 text-primary-100 hover:text-white hover:bg-primary-800 rounded-xl transition-colors">
                <FiSearch size={18} />
              </button>
              {searchOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden z-50">
                  <form onSubmit={handleSearchSubmit} className="flex items-center border-b border-slate-100">
                    <FiSearch className="ml-4 text-slate-400" size={16} />
                    <input autoFocus type="text" placeholder="Search laptops..." value={query} onChange={e => handleSearchInput(e.target.value)} className="flex-1 px-3 py-3.5 text-sm focus:outline-none" />
                    <button type="button" onClick={() => { setSearchOpen(false); setQuery(''); setSuggestions([]) }} className="p-3 text-slate-400 hover:text-slate-600"><FiX size={16} /></button>
                  </form>
                  {suggestions.length > 0 && (
                    <div className="max-h-72 overflow-y-auto py-1">
                      {suggestions.map(s => (
                        <Link key={s.id} to={`/laptops/${s.slug}`} onClick={() => { setSearchOpen(false); setQuery(''); setSuggestions([]) }} className="flex items-center justify-between px-4 py-2.5 hover:bg-primary-50 transition-colors">
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">{s.name}</p>
                            <p className="text-xs text-slate-400">{s.brand}</p>
                          </div>
                          <span className="text-sm font-bold text-primary-800 shrink-0 ml-3">{formatPrice(s.discount_price || s.price)}</span>
                        </Link>
                      ))}
                      <Link to={`/laptops?search=${encodeURIComponent(query)}`} onClick={() => { setSearchOpen(false); setQuery(''); setSuggestions([]) }} className="flex items-center justify-center gap-1 px-4 py-3 text-sm font-medium text-primary-700 hover:bg-primary-50 border-t border-slate-100">
                        View all results <FiChevronRight size={14} />
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Customer links (when logged in as customer) */}
            {isAuthenticated && !isAdmin && (
              <>
                 <Link to="/chat" className="p-2.5 text-primary-100 hover:text-white hover:bg-primary-800 rounded-xl transition-colors" title="Live Support Chat">
                  <FiMessageSquare size={18} />
                </Link>
                <Link to="/account/wishlist" className="p-2.5 text-primary-100 hover:text-accent-400 hover:bg-primary-800 rounded-xl transition-colors hidden sm:block" title="Wishlist">
                  <FiHeart size={18} />
                </Link>
                <Link to="/account/orders" className="p-2.5 text-primary-100 hover:text-white hover:bg-primary-800 rounded-xl transition-colors hidden sm:block" title="My Orders">
                  <FiPackage size={18} />
                </Link>
                <Link to="/cart" className="relative p-2.5 text-primary-100 hover:text-white hover:bg-primary-800 rounded-xl transition-colors" title="Cart">
                  <FiShoppingCart size={18} />
                  {totalItems > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-accent-500 text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-sm">
                      {totalItems}
                    </span>
                  )}
                </Link>
              </>
            )}

            {/* Guest cart */}
            {!isAuthenticated && (
              <Link to="/login" state={{ from: '/cart' }} className="relative p-2.5 text-primary-100 hover:text-white hover:bg-primary-800 rounded-xl transition-colors">
                <FiShoppingCart size={18} />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-accent-500 text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-sm">
                    {totalItems}
                  </span>
                )}
              </Link>
            )}

            {/* Profile / Auth button */}
            {isAuthenticated ? (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-primary-800 transition-colors"
                >
                  <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm border border-white/10">
                    {user?.first_name?.[0] || user?.username?.[0] || '?'}
                  </div>
                  <span className="text-sm font-semibold text-white hidden sm:block max-w-[80px] truncate">
                    {user?.first_name || user?.username}
                  </span>
                  <FiChevronDown size={14} className="text-primary-200 hidden sm:block" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden z-50">
                    {/* User info */}
                    <div className="px-4 py-3 border-b border-slate-100">
                      <p className="text-sm font-bold text-slate-900">{user?.first_name ? `${user.first_name} ${user.last_name}` : user?.username}</p>
                      <p className="text-xs text-slate-400">{user?.email}</p>
                      <span className={`mt-1 inline-block text-xs font-bold px-2 py-0.5 rounded-full ${isAdmin ? 'bg-primary-100 text-primary-800' : 'bg-emerald-100 text-emerald-700'}`}>
                        {isAdmin ? 'Admin' : 'Customer'}
                      </span>
                    </div>
                    {/* Menu items */}
                    <div className="py-1">
                      {isAdmin ? (
                        <>
                          <Link to="/admin/dashboard" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-primary-50 hover:text-primary-800 transition-colors">
                            <FiGrid size={15} className="text-slate-400" /> Dashboard
                          </Link>
                          <Link to="/admin/products" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-primary-50 hover:text-primary-800 transition-colors">
                            <FiBox size={15} className="text-slate-400" /> Products
                          </Link>
                          <Link to="/admin/orders" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-primary-50 hover:text-primary-800 transition-colors">
                            <FiShoppingCart size={15} className="text-slate-400" /> Orders
                          </Link>
                          <Link to="/admin/users" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-primary-50 hover:text-primary-800 transition-colors">
                            <FiUsers size={15} className="text-slate-400" /> Users
                          </Link>
                          <Link to="/admin/reviews" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-primary-50 hover:text-primary-800 transition-colors">
                            <FiStar size={15} className="text-slate-400" /> Reviews
                          </Link>
                          <Link to="/admin/coupons" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-primary-50 hover:text-primary-800 transition-colors">
                            <FiTag size={15} className="text-slate-400" /> Coupons
                          </Link>
                          <Link to="/admin/chat" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-primary-50 hover:text-primary-800 transition-colors">
                            <FiMessageSquare size={15} className="text-slate-400" /> Live Chats
                          </Link>
                          <Link to="/admin/contact-messages" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-primary-50 hover:text-primary-800 transition-colors">
                            <FiMail size={15} className="text-slate-400" /> Messages
                          </Link>
                        </>
                      ) : (
                        <>
                          <Link to="/account" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-primary-50 hover:text-primary-800 transition-colors">
                            <FiUser size={15} className="text-slate-400" /> My Account
                          </Link>
                          <Link to="/account/orders" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-primary-50 hover:text-primary-800 transition-colors">
                            <FiPackage size={15} className="text-slate-400" /> My Orders
                          </Link>
                          <Link to="/account/wishlist" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-primary-50 hover:text-primary-800 transition-colors">
                            <FiHeart size={15} className="text-slate-400" /> Wishlist
                          </Link>
                          <Link to="/chat" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-primary-50 hover:text-primary-800 transition-colors">
                            <FiMessageSquare size={15} className="text-slate-400" /> Live Chat
                          </Link>
                          <Link to="/account/settings" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-primary-50 hover:text-primary-800 transition-colors">
                            <FiSettings size={15} className="text-slate-400" /> Settings
                          </Link>
                        </>
                      )}
                    </div>
                    <div className="border-t border-slate-100 py-1">
                      <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors">
                        <FiLogOut size={15} /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn-primary text-sm py-2 px-4">
                Sign In
              </Link>
            )}

            {/* Mobile menu toggle */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2.5 text-slate-500 hover:text-primary-800 rounded-xl transition-colors ml-1">
              {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 shadow-lg">
          <nav className="container-pad py-3 space-y-1">
            {shopNavLinks.map(l => (
              <Link key={l.to} to={l.to} onClick={() => setMobileOpen(false)} className="block px-4 py-3 text-base font-medium text-slate-700 hover:text-primary-800 hover:bg-primary-50 rounded-xl transition-colors">
                {l.label}
              </Link>
            ))}
            {isAuthenticated && !isAdmin && (
              <>
                <Link to="/chat" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-4 py-3 text-base font-medium text-slate-700 hover:bg-primary-50 rounded-xl"><FiMessageSquare size={16} /> Live Support Chat</Link>
                <Link to="/account/wishlist" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-4 py-3 text-base font-medium text-slate-700 hover:bg-primary-50 rounded-xl"><FiHeart size={16} /> Wishlist</Link>
                <Link to="/account/orders" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-4 py-3 text-base font-medium text-slate-700 hover:bg-primary-50 rounded-xl"><FiPackage size={16} /> My Orders</Link>
                <Link to="/account" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-4 py-3 text-base font-medium text-slate-700 hover:bg-primary-50 rounded-xl"><FiUser size={16} /> My Account</Link>
              </>
            )}
            {isAuthenticated && (
              <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-3 text-base font-medium text-red-500 hover:bg-red-50 rounded-xl">
                <FiLogOut size={16} /> Sign Out
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
