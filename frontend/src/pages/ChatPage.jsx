import { useState, useEffect, useRef } from 'react'
import { FiMessageSquare, FiSend, FiInfo, FiClock, FiShield } from 'react-icons/fi'
import { getChatThread, sendChatMessage } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import Spinner from '../components/Spinner'

export default function ChatPage() {
  const { user } = useAuth()
  
  const [messages, setMessages] = useState([])
  const [chatText, setChatText] = useState('')
  const [loading, setLoading] = useState(true)
  const messagesEndRef = useRef(null)

  // Fetch chat thread on mount and start polling
  useEffect(() => {
    fetchChat()
    const interval = setInterval(fetchChat, 5000)
    return () => clearInterval(interval)
  }, [])

  // Scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  const fetchChat = async () => {
    try {
      const res = await getChatThread()
      setMessages(res.data.messages || [])
      setLoading(false)
    } catch (err) {
      console.error('Failed to fetch chat', err)
      setLoading(false)
    }
  }

  const handleSendChat = async (e) => {
    e.preventDefault()
    if (!chatText.trim()) return
    const text = chatText
    setChatText('')
    
    // Optimistic UI update
    setMessages(prev => [...prev, {
      id: Date.now(),
      text,
      is_admin: false,
      created_at: new Date().toISOString()
    }])

    try {
      await sendChatMessage(text)
      fetchChat()
    } catch {
      toast.error('Failed to send message')
    }
  }

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-50">
        <Spinner text="Connecting to support..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="container-pad max-w-4xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Support Panel / FAQs info */}
          <div className="md:col-span-1 space-y-4">
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
              <h2 className="font-extrabold text-slate-900 mb-4 text-base flex items-center gap-2">
                <FiInfo className="text-primary-700" /> Support Desk
              </h2>
              <div className="space-y-3.5 text-xs text-slate-500 leading-relaxed">
                <div className="flex gap-2">
                  <FiClock className="text-primary-600 shrink-0 mt-0.5" size={14} />
                  <div>
                    <strong className="text-slate-800 block">Response Time</strong>
                    Our agents are active Mon-Sat: 9am - 7pm and typically reply in minutes.
                  </div>
                </div>
                <div className="flex gap-2">
                  <FiShield className="text-primary-600 shrink-0 mt-0.5" size={14} />
                  <div>
                    <strong className="text-slate-800 block">Safe & Secure</strong>
                    This conversation is fully encrypted and tied directly to your account.
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-primary-950 text-white rounded-2xl p-5 shadow-sm relative overflow-hidden">
              <div className="absolute right-0 bottom-0 opacity-10">
                <FiMessageSquare size={120} />
              </div>
              <h3 className="font-bold text-sm mb-1.5">Need quick answers?</h3>
              <p className="text-xs text-white/70 leading-relaxed mb-3">Check out our general warranty guidelines or order lookups under your profile page.</p>
            </div>
          </div>

          {/* Main Chat Interface */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col h-[550px] overflow-hidden">
              
              {/* Header */}
              <div className="bg-slate-50 border-b border-slate-100 p-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center font-black text-primary-800 text-sm">
                  ML
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Mr. Laptop Support</h2>
                  <div className="flex items-center gap-1.5 text-xs text-emerald-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Online
                  </div>
                </div>
              </div>
              
              {/* Messages Body */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/30">
                {messages.length === 0 ? (
                  <div className="text-center text-slate-400 my-16">
                    <FiMessageSquare size={36} className="mx-auto mb-2 opacity-40 text-primary-600" />
                    <p className="text-sm font-medium">Hello, <strong>{user?.first_name || user?.username}</strong>!</p>
                    <p className="text-xs text-slate-400 mt-1">Send a message below to start chatting with our support agents.</p>
                  </div>
                ) : (
                  messages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.is_admin ? 'justify-start' : 'justify-end'}`}>
                      <div className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                        msg.is_admin 
                          ? 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm' 
                          : 'bg-primary-700 text-white rounded-tr-none shadow-md'
                      }`}>
                        <p className="text-sm whitespace-pre-line leading-relaxed">{msg.text}</p>
                        <p className={`text-[9px] mt-1 text-right ${
                          msg.is_admin ? 'text-slate-400' : 'text-primary-200'
                        }`}>
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input Footer */}
              <div className="p-4 bg-white border-t border-slate-100">
                <form onSubmit={handleSendChat} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Type your message..."
                    value={chatText}
                    onChange={e => setChatText(e.target.value)}
                    className="flex-1 input-field"
                  />
                  <button type="submit" disabled={!chatText.trim()} className="btn-primary px-5 rounded-xl disabled:opacity-50">
                    <FiSend size={16} />
                  </button>
                </form>
              </div>
              
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
