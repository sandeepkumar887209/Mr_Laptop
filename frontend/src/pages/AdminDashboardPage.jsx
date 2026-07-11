import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { adminGetDashboard } from '../services/api'
import Spinner from '../components/Spinner'
import { FiPackage, FiShoppingCart, FiDollarSign, FiUsers, FiAlertTriangle, FiBox, FiTrendingUp } from 'react-icons/fi'
import AdminHeader from '../components/AdminHeader'

function formatPrice(p) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p)
}

const STATUS_COLORS = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-violet-100 text-violet-700',
  shipped: 'bg-cyan-100 text-cyan-700',
  delivered: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
}

export default function AdminDashboardPage() {
  const { user, logoutUser } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminGetDashboard()
      .then(res => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="container-pad py-16"><Spinner text="Loading dashboard..." /></div>

  const cards = [
    { label: 'Total Products', value: stats?.total_products || 0, icon: FiBox, color: 'from-blue-500 to-blue-600' },
    { label: 'Total Orders', value: stats?.total_orders || 0, icon: FiShoppingCart, color: 'from-violet-500 to-violet-600' },
    { label: 'Revenue', value: formatPrice(stats?.total_revenue || 0), icon: FiDollarSign, color: 'from-emerald-500 to-emerald-600' },
    { label: 'Customers', value: stats?.total_customers || 0, icon: FiUsers, color: 'from-amber-500 to-amber-600' },
    { label: 'Pending Orders', value: stats?.pending_orders || 0, icon: FiAlertTriangle, color: 'from-red-500 to-red-600' },
    { label: 'Low Stock', value: stats?.low_stock || 0, icon: FiPackage, color: 'from-orange-500 to-orange-600' },
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminHeader />
      <div className="container-pad py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {cards.map(c => (
            <div key={c.label} className="bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-lg transition-shadow">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center mb-3`}>
                <c.icon size={20} className="text-white" />
              </div>
              <p className="text-2xl font-black text-slate-900">{c.value}</p>
              <p className="text-xs text-slate-500 font-medium mt-1">{c.label}</p>
            </div>
          ))}
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-slate-900">Recent Orders</h2>
            <Link to="/admin/orders" className="text-sm text-primary-700 font-medium hover:text-primary-900">View All →</Link>
          </div>
          {stats?.recent_orders?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-500 uppercase tracking-wider border-b border-slate-100">
                    <th className="py-3 pr-4">Order</th>
                    <th className="py-3 pr-4">Customer</th>
                    <th className="py-3 pr-4">Amount</th>
                    <th className="py-3 pr-4">Payment</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recent_orders.map(order => (
                    <tr key={order.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                      <td className="py-3 pr-4 font-bold text-primary-800">{order.order_number}</td>
                      <td className="py-3 pr-4 text-slate-700">{order.customer?.name}</td>
                      <td className="py-3 pr-4 font-semibold">{formatPrice(order.total_amount)}</td>
                      <td className="py-3 pr-4 uppercase text-xs font-medium text-slate-500">{order.payment_method}</td>
                      <td className="py-3 pr-4">
                        <span className={`badge ${STATUS_COLORS[order.status]} capitalize text-xs`}>{order.status}</span>
                      </td>
                      <td className="py-3 text-slate-400 text-xs">{new Date(order.created_at).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-slate-400 text-sm">No recent orders.</p>
          )}
        </div>
      </div>
    </div>
  )
}
