import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { adminGetContactMessages, adminUpdateContactMessage } from '../services/api'
import Spinner from '../components/Spinner'
import toast from 'react-hot-toast'
import { FiMessageSquare, FiGrid, FiBox, FiShoppingCart, FiSettings, FiLogOut, FiCheck, FiMail, FiUser, FiClock } from 'react-icons/fi'

export default function AdminContactMessagesPage() {
  const { user, logoutUser } = useAuth()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMessages()
  }, [])

  const fetchMessages = () => {
    setLoading(true)
    adminGetContactMessages()
      .then(res => setMessages(res.data))
      .catch(() => toast.error('Failed to load messages'))
      .finally(() => setLoading(false))
  }

  const markAsRead = async (id) => {
    try {
      await adminUpdateContactMessage(id, { is_read: true })
      setMessages(prev => prev.map(m => m.id === id ? { ...m, is_read: true } : m))
      toast.success('Marked as read')
    } catch {
      toast.error('Failed to update message')
    }
  }

  if (loading) return <div className="container-pad py-16"><Spinner text="Loading messages..." /></div>

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Admin Header */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30">
        <div className="container-pad flex items-center justify-between py-3">
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <FiMessageSquare size={20} className="text-primary-700" /> Messages
            </h1>
            <nav className="hidden md:flex items-center gap-1">
              {[
                { to: '/admin/dashboard', label: 'Dashboard', icon: FiGrid },
                { to: '/admin/products', label: 'Products', icon: FiBox },
                { to: '/admin/orders', label: 'Orders', icon: FiShoppingCart },
                { to: '/admin/contact-messages', label: 'Messages', icon: FiMessageSquare },
                { to: '/admin/settings', label: 'Settings', icon: FiSettings },
              ].map(l => (
                <Link key={l.to} to={l.to} className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-primary-800 hover:bg-primary-50 rounded-lg transition-colors flex items-center gap-1.5">
                  <l.icon size={14} /> {l.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500 hidden sm:block">Hi, <strong>{user?.username}</strong></span>
            <button onClick={logoutUser} className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700 font-medium">
              <FiLogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </div>

      <div className="container-pad py-8">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          {messages.length === 0 ? (
            <div className="p-12 text-center text-slate-500">No contact messages found.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {messages.map(msg => (
                <div key={msg.id} className={`p-6 transition-colors ${msg.is_read ? 'bg-white' : 'bg-primary-50/50'}`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-2">
                        {!msg.is_read && <span className="w-2 h-2 rounded-full bg-primary-600 shrink-0" />}
                        <h3 className={`text-lg font-bold ${msg.is_read ? 'text-slate-700' : 'text-slate-900'}`}>{msg.subject}</h3>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500">
                        <span className="flex items-center gap-1.5"><FiUser size={14}/> {msg.name}</span>
                        <span className="flex items-center gap-1.5"><FiMail size={14}/> {msg.email}</span>
                        <span className="flex items-center gap-1.5"><FiClock size={14}/> {new Date(msg.created_at).toLocaleString()}</span>
                      </div>

                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-slate-700 text-sm whitespace-pre-line mt-2">
                        {msg.message}
                      </div>
                    </div>
                    
                    {!msg.is_read && (
                      <button onClick={() => markAsRead(msg.id)} className="btn-secondary text-xs px-3 py-1.5 shrink-0 whitespace-nowrap">
                        <FiCheck size={14} /> Mark as Read
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
