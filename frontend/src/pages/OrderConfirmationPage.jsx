import { useLocation, Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiCheckCircle, FiPackage, FiArrowRight, FiMail, FiCreditCard } from 'react-icons/fi'

function formatPrice(p) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p)
}

const PAYMENT_LABELS = { cod: 'Cash on Delivery', upi: 'UPI Payment', card: 'Credit/Debit Card' }

export default function OrderConfirmationPage() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const order = location.state?.order

  if (!order) return <Navigate to="/" />

  return (
    <div className="container-pad py-12">
      <div className="max-w-2xl mx-auto text-center">
        {/* Success Icon */}
        <div className="relative inline-flex mb-8">
          <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center animate-bounce-subtle">
            <FiCheckCircle size={48} className="text-emerald-500" />
          </div>
          <div className="absolute inset-0 rounded-full border-4 border-emerald-200 animate-ping opacity-30" />
        </div>

        <h1 className="text-3xl font-extrabold text-slate-900 mb-3">Order Placed Successfully! 🎉</h1>
        <p className="text-slate-500 text-lg mb-2">Thank you for shopping with Mr. Laptop</p>
        <p className="text-sm text-slate-400 mb-8">We'll send you an email confirmation shortly.</p>

        {/* Order Card */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 text-left mb-8">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
                <FiPackage size={20} className="text-primary-700" />
              </div>
              <div>
                <p className="font-bold text-slate-900">{order.order_number}</p>
                <p className="text-xs text-slate-400">
                  {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>
            <span className="badge bg-amber-100 text-amber-700 capitalize">{order.status}</span>
          </div>

          {/* Items */}
          <div className="border-t border-slate-100 pt-4 mb-4">
            {order.items?.map((item, i) => (
              <div key={i} className="flex justify-between text-sm py-2">
                <span className="text-slate-700">{item.product_name} <span className="text-slate-400">×{item.quantity}</span></span>
                <span className="font-semibold">{formatPrice(item.subtotal || item.price_at_purchase * item.quantity)}</span>
              </div>
            ))}
          </div>

          {/* Financials */}
          <div className="border-t border-slate-100 pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Subtotal</span>
              <span className="font-semibold">{formatPrice(order.subtotal)}</span>
            </div>
            {parseFloat(order.discount_amount) > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-emerald-600">Discount {order.coupon_code && `(${order.coupon_code})`}</span>
                <span className="font-semibold text-emerald-600">-{formatPrice(order.discount_amount)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">GST (18%)</span>
              <span className="font-semibold">{formatPrice(order.gst_amount)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Shipping</span>
              <span className="font-semibold">{parseFloat(order.shipping_amount) === 0 ? 'FREE' : formatPrice(order.shipping_amount)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-3">
              <span className="font-bold text-slate-900">Total Paid</span>
              <span className="font-extrabold text-xl text-primary-800">{formatPrice(order.total_amount)}</span>
            </div>
          </div>

          {/* Payment */}
          <div className="border-t border-slate-100 mt-4 pt-4 flex items-center gap-2">
            <FiCreditCard size={16} className="text-slate-400" />
            <span className="text-sm text-slate-500">Payment: <strong className="text-slate-700">{PAYMENT_LABELS[order.payment_method] || order.payment_method}</strong></span>
          </div>

          {/* Delivery */}
          {order.customer && (
            <div className="border-t border-slate-100 mt-4 pt-4">
              <p className="text-sm font-semibold text-slate-700 mb-1">Delivering to:</p>
              <p className="text-sm text-slate-500">
                {order.customer.name}, {order.customer.address}, {order.customer.city}, {order.customer.state} - {order.customer.pincode}
              </p>
              <p className="text-sm text-slate-400 flex items-center gap-1 mt-1">
                <FiMail size={12} /> {order.customer.email}
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap justify-center gap-4">
          <Link to={isAuthenticated ? "/account/orders" : "/orders"} className="btn-primary">
            <FiPackage size={16} /> Track My Orders
          </Link>
          <Link to="/laptops" className="btn-secondary">
            Continue Shopping <FiArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  )
}
