import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminGetOrders, adminUpdateOrderStatus } from '../services/api'
import Spinner from '../components/Spinner'
import toast from 'react-hot-toast'
import { FiShoppingCart, FiBox, FiTag, FiTrendingUp, FiGrid, FiChevronDown } from 'react-icons/fi'

function formatPrice(p) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p)
}

const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
const STATUS_COLORS = {
  pending: 'bg-amber-100 text-amber-700', confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-violet-100 text-violet-700', shipped: 'bg-cyan-100 text-cyan-700',
  delivered: 'bg-emerald-100 text-emerald-700', cancelled: 'bg-red-100 text-red-700',
}

function AdminNav() {
  return (
    <div className="bg-white border-b border-slate-200 sticky top-16 z-30">
      <div className="container-pad flex items-center gap-6 py-3">
        <h1 className="text-xl font-black text-slate-900 flex items-center gap-2"><FiGrid size={20} className="text-primary-700" /> Admin</h1>
        <nav className="hidden md:flex items-center gap-1">
          {[{to:'/admin/dashboard',label:'Dashboard',icon:FiTrendingUp},{to:'/admin/products',label:'Products',icon:FiBox},{to:'/admin/orders',label:'Orders',icon:FiShoppingCart},{to:'/admin/coupons',label:'Coupons',icon:FiTag},{to:'/admin/contact-messages',label:'Messages',icon:FiTag},{to:'/admin/settings',label:'Settings',icon:FiGrid}].map(l=>(
            <Link key={l.to} to={l.to} className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-primary-800 hover:bg-primary-50 rounded-lg transition-colors flex items-center gap-1.5"><l.icon size={14}/> {l.label}</Link>
          ))}
        </nav>
      </div>
    </div>
  )
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    setLoading(true)
    adminGetOrders(filter ? { status: filter } : {})
      .then(res => setOrders(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [filter])

  const updateStatus = async (id, s) => {
    try {
      await adminUpdateOrderStatus(id, s)
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status: s } : o))
      toast.success(`Updated to ${s}`)
    } catch { toast.error('Failed') }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminNav />
      <div className="container-pad py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-extrabold text-slate-900">Orders ({orders.length})</h2>
          <select value={filter} onChange={e => setFilter(e.target.value)} className="text-sm border border-slate-200 rounded-xl px-3 py-2 bg-white">
            <option value="">All</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        {loading ? <Spinner /> : (
          <div className="space-y-3">
            {orders.map(o => (
              <div key={o.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm">
                <div className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50" onClick={() => setExpanded(expanded===o.id?null:o.id)}>
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="font-bold text-primary-800 text-sm">{o.order_number}</span>
                    <span className="text-sm text-slate-700 truncate">{o.customer?.name}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-bold hidden sm:block">{formatPrice(o.total_amount)}</span>
                    <select value={o.status} onChange={e=>{e.stopPropagation();updateStatus(o.id,e.target.value)}} onClick={e=>e.stopPropagation()} className={`text-xs font-bold px-3 py-1.5 rounded-full border-0 ${STATUS_COLORS[o.status]}`}>
                      {STATUSES.map(s=><option key={s} value={s}>{s}</option>)}
                    </select>
                    <FiChevronDown className={`text-slate-400 transition-transform ${expanded===o.id?'rotate-180':''}`} />
                  </div>
                </div>
                {expanded===o.id && (
                  <div className="border-t border-slate-100 p-5 bg-slate-50/50 grid sm:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Customer</h4>
                      <p className="text-sm font-semibold">{o.customer?.name}</p>
                      <p className="text-xs text-slate-500">{o.customer?.email} · {o.customer?.phone}</p>
                      <p className="text-xs text-slate-500 mt-1">{o.customer?.address}, {o.customer?.city}, {o.customer?.state} - {o.customer?.pincode}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Items</h4>
                      {o.items?.map((it,i)=>(<div key={i} className="flex justify-between text-sm py-1"><span>{it.product_name} ×{it.quantity}</span><span className="font-semibold">{formatPrice(it.price_at_purchase*it.quantity)}</span></div>))}
                      <div className="border-t mt-2 pt-2 text-xs space-y-1">
                        <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(o.subtotal)}</span></div>
                        {parseFloat(o.discount_amount)>0&&<div className="flex justify-between text-emerald-600"><span>Discount</span><span>-{formatPrice(o.discount_amount)}</span></div>}
                        <div className="flex justify-between"><span>GST</span><span>{formatPrice(o.gst_amount)}</span></div>
                        <div className="flex justify-between font-bold text-sm pt-1 border-t"><span>Total</span><span className="text-primary-800">{formatPrice(o.total_amount)}</span></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
