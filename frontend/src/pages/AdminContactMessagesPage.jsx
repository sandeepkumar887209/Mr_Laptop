import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { adminGetContactMessages, adminUpdateContactMessage } from '../services/api'
import Spinner from '../components/Spinner'
import toast from 'react-hot-toast'
import { FiCheck, FiMail, FiUser, FiClock } from 'react-icons/fi'
import AdminHeader from '../components/AdminHeader'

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
      <AdminHeader />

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
