import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminGetCoupons, adminCreateCoupon, adminDeleteCoupon } from '../services/api'
import Spinner from '../components/Spinner'
import toast from 'react-hot-toast'
import { FiShoppingCart, FiBox, FiTag, FiTrendingUp, FiGrid, FiPlus, FiTrash2, FiX, FiMessageSquare, FiSettings } from 'react-icons/fi'

function formatPrice(p) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p)
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    code: '', description: '', discount_type: 'percentage', discount_value: '',
    min_order_amount: '0', max_discount: '', usage_limit: '100', is_active: true,
  })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    adminGetCoupons()
      .then(res => setCoupons(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.code || !form.discount_value) return toast.error('Fill required fields')
    setSubmitting(true)
    try {
      const payload = {
        ...form,
        discount_value: parseFloat(form.discount_value),
        min_order_amount: parseFloat(form.min_order_amount) || 0,
        max_discount: form.max_discount ? parseFloat(form.max_discount) : null,
        usage_limit: parseInt(form.usage_limit) || 100,
      }
      const res = await adminCreateCoupon(payload)
      if (res.data.success) {
        setCoupons(prev => [res.data.coupon, ...prev])
        setShowForm(false)
        setForm({ code: '', description: '', discount_type: 'percentage', discount_value: '', min_order_amount: '0', max_discount: '', usage_limit: '100', is_active: true })
        toast.success('Coupon created!')
      }
    } catch (err) {
      toast.error('Failed to create coupon')
    } finally { setSubmitting(false) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return
    try {
      await adminDeleteCoupon(id)
      setCoupons(prev => prev.filter(c => c.id !== id))
      toast.success('Deleted')
    } catch { toast.error('Failed') }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30">
        <div className="container-pad flex items-center gap-6 py-3">
          <h1 className="text-xl font-black text-slate-900 flex items-center gap-2"><FiGrid size={20} className="text-primary-700" /> Admin</h1>
          <nav className="hidden md:flex items-center gap-1">
            {[{to:'/admin/dashboard',label:'Dashboard',icon:FiTrendingUp},{to:'/admin/products',label:'Products',icon:FiBox},{to:'/admin/orders',label:'Orders',icon:FiShoppingCart},{to:'/admin/coupons',label:'Coupons',icon:FiTag},{to:'/admin/contact-messages',label:'Messages',icon:FiMessageSquare},{to:'/admin/settings',label:'Settings',icon:FiSettings}].map(l=>(
              <Link key={l.to} to={l.to} className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-primary-800 hover:bg-primary-50 rounded-lg transition-colors flex items-center gap-1.5"><l.icon size={14}/> {l.label}</Link>
            ))}
          </nav>
        </div>
      </div>

      <div className="container-pad py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-extrabold text-slate-900">Coupons</h2>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm">
            {showForm ? <><FiX size={16} /> Cancel</> : <><FiPlus size={16} /> Create Coupon</>}
          </button>
        </div>

        {/* Create Form */}
        {showForm && (
          <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mb-6">
            <h3 className="font-bold text-slate-900 mb-4">New Coupon</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-1 block">Code *</label>
                <input value={form.code} onChange={e => setForm(f => ({...f, code: e.target.value.toUpperCase()}))} placeholder="SAVE20" className="input-field uppercase" required />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-1 block">Type</label>
                <select value={form.discount_type} onChange={e => setForm(f => ({...f, discount_type: e.target.value}))} className="input-field">
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₹)</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-1 block">Value *</label>
                <input type="number" value={form.discount_value} onChange={e => setForm(f => ({...f, discount_value: e.target.value}))} placeholder={form.discount_type === 'percentage' ? '20' : '5000'} className="input-field" required />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-1 block">Min Order (₹)</label>
                <input type="number" value={form.min_order_amount} onChange={e => setForm(f => ({...f, min_order_amount: e.target.value}))} className="input-field" />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-1 block">Max Discount (₹)</label>
                <input type="number" value={form.max_discount} onChange={e => setForm(f => ({...f, max_discount: e.target.value}))} placeholder="Optional" className="input-field" />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-1 block">Usage Limit</label>
                <input type="number" value={form.usage_limit} onChange={e => setForm(f => ({...f, usage_limit: e.target.value}))} className="input-field" />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="text-sm font-semibold text-slate-700 mb-1 block">Description</label>
                <input value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} placeholder="Save 20% on orders above ₹50,000" className="input-field" />
              </div>
            </div>
            <button type="submit" disabled={submitting} className="btn-primary mt-4 text-sm">
              {submitting ? 'Creating...' : 'Create Coupon'}
            </button>
          </form>
        )}

        {loading ? <Spinner /> : (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 uppercase tracking-wider border-b border-slate-100 bg-slate-50">
                  <th className="p-4">Code</th>
                  <th className="p-4">Discount</th>
                  <th className="p-4">Min Order</th>
                  <th className="p-4">Used</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map(c => (
                  <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                    <td className="p-4 font-bold text-primary-800">{c.code}</td>
                    <td className="p-4">
                      {c.discount_type === 'percentage' ? `${c.discount_value}%` : formatPrice(c.discount_value)}
                      {c.max_discount && <span className="text-xs text-slate-400 ml-1">(max {formatPrice(c.max_discount)})</span>}
                    </td>
                    <td className="p-4">{formatPrice(c.min_order_amount)}</td>
                    <td className="p-4">{c.times_used}/{c.usage_limit}</td>
                    <td className="p-4">
                      <span className={`badge text-xs ${c.is_active && c.is_valid ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                        {c.is_active && c.is_valid ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="p-4">
                      <button onClick={() => handleDelete(c.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <FiTrash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {coupons.length === 0 && <div className="text-center py-12 text-slate-400 text-sm">No coupons yet.</div>}
          </div>
        )}
      </div>
    </div>
  )
}
