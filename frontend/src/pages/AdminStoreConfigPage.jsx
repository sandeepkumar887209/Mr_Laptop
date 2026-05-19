import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getStoreConfig, updateStoreConfig } from '../services/api'
import Spinner from '../components/Spinner'
import toast from 'react-hot-toast'
import { FiSettings, FiGrid, FiBox, FiShoppingCart, FiTag, FiLogOut, FiSave, FiImage } from 'react-icons/fi'

export default function AdminStoreConfigPage() {
  const { user, logoutUser } = useAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({ name: '', address: '', phone: '', email: '' })
  const [logoFile, setLogoFile] = useState(null)
  const [currentLogo, setCurrentLogo] = useState('')
  const fileInputRef = useRef()

  useEffect(() => {
    getStoreConfig().then(res => {
      setFormData({
        name: res.data.name || '',
        address: res.data.address || '',
        phone: res.data.phone || '',
        email: res.data.email || ''
      })
      setCurrentLogo(res.data.logo || '')
    }).catch(() => toast.error('Failed to load store config')).finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const data = new FormData()
      data.append('name', formData.name)
      data.append('address', formData.address)
      data.append('phone', formData.phone)
      data.append('email', formData.email)
      if (logoFile) data.append('logo_upload', logoFile)

      const res = await updateStoreConfig(data)
      toast.success('Store configuration updated!')
      setCurrentLogo(res.data.config.logo)
      setLogoFile(null)
    } catch {
      toast.error('Failed to update config')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="container-pad py-16"><Spinner text="Loading..." /></div>

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Admin Header */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30">
        <div className="container-pad flex items-center justify-between py-3">
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <FiSettings size={20} className="text-primary-700" /> Store Settings
            </h1>
            <nav className="hidden md:flex items-center gap-1">
              {[
                { to: '/admin/dashboard', label: 'Dashboard', icon: FiGrid },
                { to: '/admin/products', label: 'Products', icon: FiBox },
                { to: '/admin/orders', label: 'Orders', icon: FiShoppingCart },
                { to: '/admin/contact-messages', label: 'Messages', icon: FiTag },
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

      <div className="container-pad py-8 max-w-3xl">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4">Store Configuration</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Store Name</label>
              <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="input-field" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Contact Phone</label>
                <input required type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Contact Email</label>
                <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="input-field" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Store Address</label>
              <textarea required rows={3} value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="input-field resize-none" />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Store Logo</label>
              <div className="flex items-center gap-4 mt-2">
                {currentLogo && !logoFile && (
                  <img src={currentLogo} alt="Logo" className="w-16 h-16 object-contain border border-slate-200 rounded-lg p-1 bg-white" />
                )}
                <button type="button" onClick={() => fileInputRef.current?.click()} className="btn-secondary px-4">
                  <FiImage size={16} /> {logoFile ? logoFile.name : (currentLogo ? 'Change Logo' : 'Upload Logo')}
                </button>
                <input type="file" accept="image/*" ref={fileInputRef} className="hidden" onChange={e => setLogoFile(e.target.files[0])} />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button type="submit" disabled={saving} className="btn-primary px-8">
                <FiSave size={16} /> {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
