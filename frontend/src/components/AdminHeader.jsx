import { Link } from 'react-router-dom'
import {
  FiGrid,
  FiBox,
  FiShoppingCart,
  FiUsers,
  FiStar,
  FiTag,
  FiMessageSquare,
  FiMail,
  FiSettings
} from 'react-icons/fi'

export default function AdminHeader({ activeTitle }) {
  const navLinks = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: FiGrid },
    { to: '/admin/products', label: 'Products', icon: FiBox },
    { to: '/admin/orders', label: 'Orders', icon: FiShoppingCart },
    { to: '/admin/users', label: 'Users', icon: FiUsers },
    { to: '/admin/reviews', label: 'Reviews', icon: FiStar },
    { to: '/admin/coupons', label: 'Coupons', icon: FiTag },
    { to: '/admin/chat', label: 'Live Chats', icon: FiMessageSquare },
    { to: '/admin/contact-messages', label: 'Messages', icon: FiMail },
    { to: '/admin/settings', label: 'Settings', icon: FiSettings },
  ]

  const activeLink = navLinks.find(l => window.location.pathname.startsWith(l.to))
  const displayTitle = activeTitle || activeLink?.label || 'Admin Panel'
  const HeaderIcon = activeLink?.icon || FiGrid

  return (
    <div className="bg-white border-b border-slate-200 sticky top-16 z-30 shadow-sm">
      <div className="container-pad flex flex-col md:flex-row md:items-center md:justify-between py-2.5 gap-3">
        <div className="flex items-center gap-6">
          <h1 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <HeaderIcon size={18} className="text-primary-700" /> {displayTitle}
          </h1>
        </div>
        
        <nav className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {navLinks.map(l => {
            const Icon = l.icon
            const isActive = window.location.pathname.startsWith(l.to)
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 flex items-center gap-1.5 shrink-0 ${
                  isActive
                    ? 'bg-primary-50 text-primary-800 shadow-sm'
                    : 'text-slate-600 hover:text-primary-800 hover:bg-primary-50'
                }`}
              >
                <Icon size={13} /> {l.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
