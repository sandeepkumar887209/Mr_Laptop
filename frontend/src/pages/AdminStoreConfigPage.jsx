import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getStoreConfig, updateStoreConfig } from '../services/api'
import Spinner from '../components/Spinner'
import toast from 'react-hot-toast'
import { FiSave, FiImage } from 'react-icons/fi'
import AdminHeader from '../components/AdminHeader'

export default function AdminStoreConfigPage() {
  const { user, logoutUser } = useAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({ name: '', address: '', phone: '', email: '', facebook: '', twitter: '', instagram: '', linkedin: '', shipping_fee: 999, free_shipping_threshold: 50000 })
  const [logoFile, setLogoFile] = useState(null)
  const [currentLogo, setCurrentLogo] = useState('')
  const fileInputRef = useRef()

  useEffect(() => {
    getStoreConfig().then(res => {
      setFormData({
        name: res.data.name || '',
        address: res.data.address || '',
        phone: res.data.phone || '',
        email: res.data.email || '',
        facebook: res.data.facebook || '',
        twitter: res.data.twitter || '',
        instagram: res.data.instagram || '',
        linkedin: res.data.linkedin || '',
        shipping_fee: res.data.shipping_fee !== undefined ? res.data.shipping_fee : 999,
        free_shipping_threshold: res.data.free_shipping_threshold !== undefined ? res.data.free_shipping_threshold : 50000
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
      data.append('facebook', formData.facebook)
      data.append('twitter', formData.twitter)
      data.append('instagram', formData.instagram)
      data.append('linkedin', formData.linkedin)
      data.append('shipping_fee', formData.shipping_fee)
      data.append('free_shipping_threshold', formData.free_shipping_threshold)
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
      <AdminHeader />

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

            <div className="pt-4 border-t border-slate-100">
              <h3 className="text-md font-bold text-slate-900 mb-4">Shipping Configuration</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Standard Shipping Fee (₹)</label>
                  <input type="number" step="0.01" required value={formData.shipping_fee} onChange={e => setFormData({...formData, shipping_fee: e.target.value})} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Free Shipping Threshold (₹)</label>
                  <input type="number" step="0.01" required value={formData.free_shipping_threshold} onChange={e => setFormData({...formData, free_shipping_threshold: e.target.value})} className="input-field" />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <h3 className="text-md font-bold text-slate-900 mb-4">Social Media Links</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Facebook URL</label>
                  <input type="url" value={formData.facebook} onChange={e => setFormData({...formData, facebook: e.target.value})} className="input-field" placeholder="https://facebook.com/..." />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Twitter URL</label>
                  <input type="url" value={formData.twitter} onChange={e => setFormData({...formData, twitter: e.target.value})} className="input-field" placeholder="https://twitter.com/..." />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Instagram URL</label>
                  <input type="url" value={formData.instagram} onChange={e => setFormData({...formData, instagram: e.target.value})} className="input-field" placeholder="https://instagram.com/..." />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">LinkedIn URL</label>
                  <input type="url" value={formData.linkedin} onChange={e => setFormData({...formData, linkedin: e.target.value})} className="input-field" placeholder="https://linkedin.com/..." />
                </div>
              </div>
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
