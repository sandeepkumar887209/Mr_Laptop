import { useState } from 'react'
import { Link } from 'react-router-dom'
import { lookupOrders, cancelOrder } from '../services/api'
import Spinner from '../components/Spinner'
import toast from 'react-hot-toast'
import { FiPackage, FiMail, FiClock, FiCheck, FiTruck, FiX as FiCancel } from 'react-icons/fi'

function formatPrice(p) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p)
}

function formatDateTime(dStr) {
  if (!dStr) return '';
  return new Date(dStr).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

const STATUS_MAP = {
  pending:    { color: 'bg-amber-100 text-amber-700', icon: FiClock },
  confirmed:  { color: 'bg-blue-100 text-blue-700', icon: FiCheck },
  processing: { color: 'bg-violet-100 text-violet-700', icon: FiPackage },
  shipped:    { color: 'bg-cyan-100 text-cyan-700', icon: FiTruck },
  delivered:  { color: 'bg-emerald-100 text-emerald-700', icon: FiCheck },
  cancelled:  { color: 'bg-red-100 text-red-700', icon: FiCancel },
}

export default function OrderHistoryPage() {
  const [email, setEmail] = useState(() => localStorage.getItem('mr_laptop_email') || '')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [expandedOrder, setExpandedOrder] = useState(null)
  const [cancelling, setCancelling] = useState(null)

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    setCancelling(orderId);
    try {
      await cancelOrder(orderId);
      toast.success('Order cancelled successfully.');
      fetchOrders();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to cancel order.');
    } finally {
      setCancelling(null);
    }
  }

  const fetchOrders = async () => {
    if (!email.trim()) return
    localStorage.setItem('mr_laptop_email', email)
    setLoading(true)
    try {
      const res = await lookupOrders(email)
      setOrders(res.data)
      setLoaded(true)
    } catch { toast.error('Failed to load orders') }
    finally { setLoading(false) }
  }

  return (
    <div className="container-pad py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-3">
          <FiPackage className="text-primary-700" /> Order History
        </h1>
        <p className="text-slate-500 text-sm mt-1">Track your orders and view purchase history</p>
      </div>

      {/* Email Lookup */}
      {!loaded && (
        <div className="max-w-md mx-auto text-center py-12">
          <div className="w-20 h-20 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiPackage size={32} className="text-primary-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">View Your Orders</h2>
          <p className="text-slate-400 text-sm mb-6">Enter the email you used while placing orders</p>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && fetchOrders()}
                className="w-full pl-9 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
              />
            </div>
            <button onClick={fetchOrders} disabled={!email.trim()} className="btn-primary px-6">View</button>
          </div>
        </div>
      )}

      {loading && <Spinner text="Loading orders..." />}

      {loaded && !loading && orders.length === 0 && (
        <div className="text-center py-16">
          <h3 className="text-lg font-semibold text-slate-700 mb-2">No orders found</h3>
          <p className="text-slate-400 text-sm">No orders found for {email}</p>
        </div>
      )}

      {loaded && orders.length > 0 && (
        <div className="space-y-4">
          {orders.map(order => {
            const st = STATUS_MAP[order.status] || STATUS_MAP.pending
            const StIcon = st.icon
            const isExpanded = expandedOrder === order.id

            return (
              <div key={order.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <button
                  onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                  className="w-full p-5 flex items-center justify-between hover:bg-slate-50 transition-colors text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center">
                      <FiPackage size={22} className="text-primary-700" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{order.order_number}</p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Order Placed: {formatDateTime(order.created_at)}
                        {' · '}{order.items?.length || 0} item{(order.items?.length || 0) !== 1 ? 's' : ''}
                      </p>
                      {order.status_history && order.status_history.length > 0 ? (
                        <div className="mt-2 text-xs text-slate-500">
                          <p className="font-semibold text-slate-600 mb-0.5">Status History:</p>
                          {order.status_history.map((h, i) => (
                            <p key={i}>
                              <span className="capitalize">{h.status}</span> at {formatDateTime(h.timestamp)}
                            </p>
                          ))}
                        </div>
                      ) : (
                        order.updated_at && order.updated_at !== order.created_at && (
                          <p className="text-xs text-slate-400 mt-0.5">
                            Status Updated: {formatDateTime(order.updated_at)}
                          </p>
                        )
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-extrabold text-primary-800 text-lg hidden sm:block">{formatPrice(order.total_amount)}</span>
                    <span className={`badge ${st.color} flex items-center gap-1 capitalize`}>
                      <StIcon size={12} /> {order.status}
                    </span>
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-slate-100 p-5 bg-slate-50/50 space-y-4">
                    {/* Items */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Items</h4>
                      {order.items?.map((item, i) => (
                        <div key={i} className="flex justify-between text-sm py-2 border-b border-slate-100 last:border-0">
                          <span className="text-slate-700">
                            {item.product_slug ? (
                              <Link to={`/laptops/${item.product_slug}`} className="hover:text-primary-600 underline decoration-slate-300 underline-offset-2">
                                {item.product_name}
                              </Link>
                            ) : (
                              item.product_name
                            )}
                            <span className="text-slate-400"> ×{item.quantity}</span>
                          </span>
                          <span className="font-semibold">{formatPrice(item.price_at_purchase * item.quantity)}</span>
                        </div>
                      ))}
                    </div>
                    {/* Financials */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="bg-white rounded-xl p-3">
                        <p className="text-xs text-slate-400">Subtotal</p>
                        <p className="font-semibold text-sm">{formatPrice(order.subtotal)}</p>
                      </div>
                      <div className="bg-white rounded-xl p-3">
                        <p className="text-xs text-slate-400">GST</p>
                        <p className="font-semibold text-sm">{formatPrice(order.gst_amount)}</p>
                      </div>
                      <div className="bg-white rounded-xl p-3">
                        <p className="text-xs text-slate-400">Shipping</p>
                        <p className="font-semibold text-sm">{parseFloat(order.shipping_amount) === 0 ? 'FREE' : formatPrice(order.shipping_amount)}</p>
                      </div>
                      <div className="bg-white rounded-xl p-3">
                        <p className="text-xs text-slate-400">Payment</p>
                        <p className="font-semibold text-sm uppercase">{order.payment_method}</p>
                      </div>
                    </div>
                    {order.coupon_code && (
                      <p className="text-xs text-emerald-600">Coupon applied: <strong>{order.coupon_code}</strong> (-{formatPrice(order.discount_amount)})</p>
                    )}
                    
                    {(order.status === 'pending' || order.status === 'confirmed') && (
                      <div className="pt-2 border-t border-slate-100 flex justify-end">
                        <button 
                          onClick={() => handleCancelOrder(order.id)}
                          disabled={cancelling === order.id}
                          className="px-4 py-2 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                        >
                          {cancelling === order.id ? 'Cancelling...' : 'Cancel Order'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
