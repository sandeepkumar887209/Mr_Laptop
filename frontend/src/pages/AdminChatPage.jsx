import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { adminGetChatThreads, adminGetChatThreadDetail, adminSendChatMessage } from '../services/api'
import Spinner from '../components/Spinner'
import toast from 'react-hot-toast'
import { FiMessageSquare, FiSend } from 'react-icons/fi'
import AdminHeader from '../components/AdminHeader'

export default function AdminChatPage() {
  const { user, logoutUser } = useAuth()
  const [threads, setThreads] = useState([])
  const [loading, setLoading] = useState(true)
  
  const [activeThreadId, setActiveThreadId] = useState(null)
  const [messages, setMessages] = useState([])
  const [chatText, setChatText] = useState('')
  const messagesEndRef = useRef(null)

  useEffect(() => {
    fetchThreads()
    const interval = setInterval(fetchThreads, 5000) // Poll for new threads/badges
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (activeThreadId) {
      fetchActiveThreadMessages()
      const interval = setInterval(fetchActiveThreadMessages, 5000) // Poll for new messages in active thread
      return () => clearInterval(interval)
    }
  }, [activeThreadId])

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  const fetchThreads = () => {
    adminGetChatThreads()
      .then(res => {
        setThreads(res.data)
        setLoading(false)
      })
      .catch(() => {
        if (loading) toast.error('Failed to load chat threads')
        setLoading(false)
      })
  }

  const fetchActiveThreadMessages = () => {
    adminGetChatThreadDetail(activeThreadId)
      .then(res => setMessages(res.data))
      .catch(console.error)
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!chatText.trim() || !activeThreadId) return
    const text = chatText
    setChatText('')
    
    // Optimistic UI update
    setMessages(prev => [...prev, {
      id: Date.now(),
      text,
      is_admin: true,
      created_at: new Date().toISOString()
    }])
    
    try {
      await adminSendChatMessage(activeThreadId, text)
      fetchActiveThreadMessages()
      fetchThreads() // Update last message in sidebar
    } catch {
      toast.error('Failed to send message')
    }
  }

  if (loading) return <div className="container-pad py-16"><Spinner text="Loading chats..." /></div>

  const activeThread = threads.find(t => t.id === activeThreadId)

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <AdminHeader />
      <div className="container-pad py-8 flex-1 flex flex-col h-[calc(100vh-140px)]">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm flex-1 flex overflow-hidden">
          
          {/* Sidebar: Thread List */}
          <div className="w-1/3 border-r border-slate-100 flex flex-col">
            <div className="p-4 border-b border-slate-100 bg-slate-50">
              <h2 className="font-bold text-slate-900">Active Conversations</h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              {threads.length === 0 ? (
                <div className="p-6 text-center text-slate-500 text-sm">No active chats.</div>
              ) : (
                threads.map(thread => (
                  <button
                    key={thread.id}
                    onClick={() => { setActiveThreadId(thread.id); setMessages([]); }}
                    className={`w-full text-left p-4 border-b border-slate-100 transition-colors hover:bg-primary-50/50 ${activeThreadId === thread.id ? 'bg-primary-50 border-l-4 border-l-primary-600' : 'border-l-4 border-l-transparent'}`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-bold text-slate-900 text-sm">{thread.customer_name}</span>
                      {thread.last_message && (
                        <span className="text-[10px] text-slate-400">
                          {new Date(thread.last_message.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      )}
                    </div>
                    <div className="flex justify-between items-center">
                      <p className="text-xs text-slate-500 truncate pr-2">
                        {thread.last_message ? (thread.last_message.is_admin ? `You: ${thread.last_message.text}` : thread.last_message.text) : 'No messages yet'}
                      </p>
                      {thread.unread_count > 0 && (
                        <span className="bg-primary-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                          {thread.unread_count}
                        </span>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Main Area: Chat UI */}
          <div className="flex-1 flex flex-col bg-slate-50/30">
            {activeThreadId ? (
              <>
                <div className="p-4 border-b border-slate-100 bg-white flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-slate-900">{activeThread?.customer_name}</h2>
                    <p className="text-xs text-slate-500">{activeThread?.customer_email}</p>
                  </div>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {messages.length === 0 && (
                    <div className="text-center text-slate-500 my-10 text-sm">No messages in this thread.</div>
                  )}
                  {messages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.is_admin ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[75%] rounded-2xl px-4 py-2 ${!msg.is_admin ? 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm' : 'bg-primary-700 text-white rounded-tr-none shadow-md'}`}>
                        <p className="text-sm whitespace-pre-line">{msg.text}</p>
                        <p className={`text-[10px] mt-1 text-right ${!msg.is_admin ? 'text-slate-400' : 'text-primary-200'}`}>
                          {new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                <div className="p-4 bg-white border-t border-slate-100">
                  <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Type your reply..."
                      value={chatText}
                      onChange={e => setChatText(e.target.value)}
                      className="flex-1 input-field"
                    />
                    <button type="submit" disabled={!chatText.trim()} className="btn-primary px-6 rounded-xl disabled:opacity-50">
                      <FiSend size={18} />
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                <FiMessageSquare size={48} className="mb-4 opacity-50" />
                <p>Select a conversation to start chatting</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
