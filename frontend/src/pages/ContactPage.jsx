import { useState, useEffect, useRef } from 'react'
import { FiMail, FiPhone, FiMapPin, FiClock, FiSend, FiCheck, FiMessageSquare } from 'react-icons/fi'
import { submitContactMessage, getChatThread, sendChatMessage } from '../services/api'
import { useStoreConfig } from '../context/StoreConfigContext'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import Spinner from '../components/Spinner'

export default function ContactPage() {
  const config = useStoreConfig()
  const { user } = useAuth()
  
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' })
  const [sent, setSent] = useState(false)
  const [errors, setErrors] = useState({})

  // Chat State
  const [messages, setMessages] = useState([])
  const [chatText, setChatText] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const messagesEndRef = useRef(null)

  // Fetch chat if logged in
  useEffect(() => {
    if (user) {
      fetchChat()
      const interval = setInterval(fetchChat, 5000)
      return () => clearInterval(interval)
    }
  }, [user])

  // Scroll to bottom when messages change
  useEffect(() => {
    if (user && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  const fetchChat = async () => {
    try {
      const res = await getChatThread()
      setMessages(res.data.messages || [])
    } catch (err) {
      console.error('Failed to fetch chat', err)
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

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }))
    if (errors[k]) setErrors(e => ({ ...e, [k]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim())    e.name    = 'Name is required'
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required'
    if (!form.message.trim()) e.message = 'Message is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    try {
      await submitContactMessage(form)
      setSent(true)
      toast.success('Message sent! We will get back to you soon.')
      setForm({ name: '', email: '', phone: '', subject: '', message: '' })
    } catch {
      toast.error('Failed to send message. Please try again.')
    }
  }

  const INFO = [
    { icon: FiPhone, title: 'Call Us', lines: [config?.phone || '+91 98765 43210'] },
    { icon: FiMail,  title: 'Email Us', lines: [config?.email || 'sales@mrlaptop.in'] },
    { icon: FiMapPin, title: 'Visit Us', lines: [(config?.address || '123 Tech Street, Bengaluru').split(',').map(s=>s.trim())] },
    { icon: FiClock,  title: 'Working Hours', lines: ['Mon–Sat: 9:00 AM – 7:00 PM', 'Sunday: 10:00 AM – 4:00 PM'] },
  ]

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-900 to-primary-800 text-white py-16">
        <div className="container-pad text-center">
          <h1 className="text-4xl font-extrabold mb-3">Get in Touch</h1>
          <p className="text-white/70 text-lg max-w-xl mx-auto">
            {user ? "Chat live with our support team or find our contact details below." : "Have questions about a laptop, need expert advice, or want to place a bulk order? We're here to help."}
          </p>
        </div>
      </section>

      <div className="container-pad py-14">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Contact Info */}
          <div className="space-y-5">
            <h2 className="text-xl font-bold text-slate-900 mb-2">Contact Information</h2>
            {INFO.map(info => (
              <div key={info.title} className="flex gap-4 bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-200">
                <div className="w-11 h-11 bg-primary-50 rounded-xl flex items-center justify-center shrink-0">
                  <info.icon size={20} className="text-primary-700" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900 text-sm mb-1">{info.title}</p>
                  {info.lines.map((l, i) => Array.isArray(l) ? l.map((sub, j) => <p key={j} className="text-sm text-slate-500">{sub}</p>) : <p key={i} className="text-sm text-slate-500">{l}</p>)}
                </div>
              </div>
            ))}
          </div>

          {/* Main Interaction Area (Chat or Form) */}
          <div className="lg:col-span-2">
            {user ? (
              // Live Chat UI for logged in users
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col h-[600px] overflow-hidden">
                <div className="bg-slate-50 border-b border-slate-100 p-4 flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <FiMessageSquare className="text-primary-700" size={18} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Live Support Chat</h2>
                    <p className="text-xs text-slate-500">We typically reply within a few minutes.</p>
                  </div>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
                  {messages.length === 0 && (
                    <div className="text-center text-slate-500 my-10">
                      <FiMessageSquare size={32} className="mx-auto mb-2 text-slate-300" />
                      <p>Send a message to start chatting with us!</p>
                    </div>
                  )}
                  {messages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.is_admin ? 'justify-start' : 'justify-end'}`}>
                      <div className={`max-w-[75%] rounded-2xl px-4 py-2 ${msg.is_admin ? 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm' : 'bg-primary-700 text-white rounded-tr-none shadow-md'}`}>
                        <p className="text-sm whitespace-pre-line">{msg.text}</p>
                        <p className={`text-[10px] mt-1 text-right ${msg.is_admin ? 'text-slate-400' : 'text-primary-200'}`}>
                          {new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                <div className="p-4 bg-white border-t border-slate-100">
                  <form onSubmit={handleSendChat} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Type your message..."
                      value={chatText}
                      onChange={e => setChatText(e.target.value)}
                      className="flex-1 input-field"
                    />
                    <button type="submit" disabled={!chatText.trim()} className="btn-primary px-6 rounded-xl disabled:opacity-50">
                      <FiSend size={18} />
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              // Contact Form for guests
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
                <div className="mb-6 flex justify-between items-end">
                  <h2 className="text-xl font-bold text-slate-900">Send us a Message</h2>
                  <p className="text-sm text-slate-500">Login to chat live.</p>
                </div>

                {sent ? (
                  <div className="text-center py-10">
                    <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <FiCheck size={32} className="text-emerald-600" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">Message Sent!</h3>
                    <p className="text-slate-500 mb-5">We'll get back to you within 24 hours.</p>
                    <button onClick={() => setSent(false)} className="btn-secondary text-sm">Send Another Message</button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Full Name *</label>
                        <input type="text" placeholder="Rahul Sharma" value={form.name} onChange={e => set('name', e.target.value)} className={`input-field ${errors.name ? 'input-error' : ''}`} />
                        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email Address *</label>
                        <input type="email" placeholder="rahul@email.com" value={form.email} onChange={e => set('email', e.target.value)} className={`input-field ${errors.email ? 'input-error' : ''}`} />
                        {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone Number</label>
                        <input type="tel" placeholder="98765 43210" value={form.phone} onChange={e => set('phone', e.target.value)} className="input-field" />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Subject</label>
                        <select value={form.subject} onChange={e => set('subject', e.target.value)} className="input-field">
                          <option value="">Select a subject</option>
                          <option>Product Enquiry</option>
                          <option>Order Status</option>
                          <option>Return / Refund</option>
                          <option>Bulk / Corporate Order</option>
                          <option>Technical Support</option>
                          <option>Other</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Message *</label>
                      <textarea rows={5} placeholder="Tell us how we can help you..." value={form.message} onChange={e => set('message', e.target.value)} className={`input-field resize-none ${errors.message ? 'input-error' : ''}`} />
                      {errors.message && <p className="text-xs text-red-500 mt-1">{errors.message}</p>}
                    </div>
                    <button type="submit" className="btn-primary text-base px-8 py-3.5">
                      <FiSend size={17} /> Send Message
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
