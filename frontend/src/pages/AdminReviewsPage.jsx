import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminGetReviews, adminUpdateReview, adminDeleteReview } from '../services/api'
import Spinner from '../components/Spinner'
import toast from 'react-hot-toast'
import { FaStar } from 'react-icons/fa'
import { FiCheck, FiTrash2, FiStar, FiUsers, FiBox, FiTag, FiShoppingCart, FiTrendingUp, FiGrid, FiShield, FiMessageSquare, FiSettings } from 'react-icons/fi'

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('pending')

  useEffect(() => {
    setLoading(true)
    adminGetReviews({ status: statusFilter })
      .then(res => setReviews(res.data || []))
      .catch(() => setReviews([]))
      .finally(() => setLoading(false))
  }, [statusFilter])

  const handleApprove = async (id) => {
    try {
      await adminUpdateReview(id, { is_approved: true })
      setReviews(prev => prev.filter(r => r.id !== id))
      toast.success('Review approved')
    } catch { toast.error('Failed') }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review?')) return
    try {
      await adminDeleteReview(id)
      setReviews(prev => prev.filter(r => r.id !== id))
      toast.success('Review deleted')
    } catch { toast.error('Failed') }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30">
        <div className="container-pad flex items-center gap-4 py-3">
          <span className="text-xl font-black flex items-center gap-2"><FiGrid size={20} className="text-primary-700"/>Admin</span>
          <nav className="hidden md:flex gap-1">
            {[{to:'/admin/dashboard',l:'Dashboard',icon:FiTrendingUp},{to:'/admin/products',l:'Products',icon:FiBox},{to:'/admin/orders',l:'Orders',icon:FiShoppingCart},{to:'/admin/users',l:'Users',icon:FiUsers},{to:'/admin/reviews',l:'Reviews',icon:FiShield},{to:'/admin/coupons',l:'Coupons',icon:FiTag},{to:'/admin/contact-messages',l:'Messages',icon:FiMessageSquare},{to:'/admin/settings',l:'Settings',icon:FiSettings}].map(x=>(
              <Link key={x.to} to={x.to} className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-primary-800 hover:bg-primary-50 rounded-lg flex items-center gap-1.5"><x.icon size={13}/>{x.l}</Link>
            ))}
          </nav>
        </div>
      </div>
      <div className="container-pad py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-extrabold text-slate-900">Reviews</h2>
          <div className="flex gap-2">
            {['pending','approved','all'].map(s=>(
              <button key={s} onClick={()=>setStatusFilter(s)} className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-colors ${statusFilter===s?'bg-primary-800 text-white':'bg-white border border-slate-200 text-slate-600 hover:border-primary-300'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>
        {loading ? <Spinner/> : reviews.length===0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
            <FiStar size={40} className="mx-auto text-slate-200 mb-3"/>
            <p className="text-slate-400">No {statusFilter} reviews found.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map(r=>(
              <div key={r.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center font-bold text-primary-800 text-sm">{r.customer_name?.[0]||'?'}</div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{r.customer_name}</p>
                        <p className="text-xs text-slate-400">{r.customer_email}</p>
                      </div>
                      <div className="flex gap-0.5">
                        {[1,2,3,4,5].map(s=><FaStar key={s} size={12} className={s<=r.rating?'text-accent-500':'text-slate-200'}/>)}
                      </div>
                      {r.is_verified_purchase && <span className="badge bg-emerald-100 text-emerald-700 text-xs">Verified</span>}
                      {r.is_approved && <span className="badge bg-blue-100 text-blue-700 text-xs">Approved</span>}
                    </div>
                    {r.title && <p className="font-semibold text-slate-800 text-sm mb-1">{r.title}</p>}
                    <p className="text-sm text-slate-600 leading-relaxed">{r.comment}</p>
                    <p className="text-xs text-slate-400 mt-2">Product: <strong className="text-slate-600">{r.product_name}</strong> · {new Date(r.created_at).toLocaleDateString('en-IN')}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {!r.is_approved && (
                      <button onClick={()=>handleApprove(r.id)} className="p-2 text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors" title="Approve">
                        <FiCheck size={16}/>
                      </button>
                    )}
                    <button onClick={()=>handleDelete(r.id)} className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                      <FiTrash2 size={16}/>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
