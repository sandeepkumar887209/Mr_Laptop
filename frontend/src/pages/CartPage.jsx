import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { applyCoupon } from '../services/api'
import CartItem from '../components/CartItem'
import toast from 'react-hot-toast'
import { FiShoppingBag, FiArrowRight, FiTag, FiX, FiPercent } from 'react-icons/fi'

function formatPrice(p) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p)
}

export default function CartPage() {
  const { cartItems, totalPrice, totalItems, clearCart } = useCart()
  const [couponCode, setCouponCode] = useState('')
  const [couponApplied, setCouponApplied] = useState(null)
  const [applyingCoupon, setApplyingCoupon] = useState(false)

  if (cartItems.length === 0) {
    return (
      <div className="container-pad py-20 text-center">
        <div className="max-w-md mx-auto">
          <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiShoppingBag size={40} className="text-slate-300" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-3">Your Cart is Empty</h2>
          <p className="text-slate-400 mb-8">Looks like you haven't added any laptops yet. Browse our collection and find your perfect match!</p>
          <Link to="/laptops" className="btn-primary text-base px-10 py-3.5">
            Browse Laptops <FiArrowRight size={18} />
          </Link>
        </div>
      </div>
    )
  }

  const shipping = totalPrice >= 50000 ? 0 : 999
  const discountAmount = couponApplied ? parseFloat(couponApplied.discount_amount) : 0
  const taxable = totalPrice - discountAmount
  const gstAmount = Math.round(taxable * 18 / 100)
  const grandTotal = taxable + gstAmount + shipping

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return
    setApplyingCoupon(true)
    try {
      const res = await applyCoupon(couponCode.trim(), totalPrice)
      if (res.data.success) {
        setCouponApplied(res.data)
        toast.success(`Coupon applied! You save ${formatPrice(res.data.discount_amount)}`)
      }
    } catch (err) {
      const errors = err.response?.data?.errors
      const msg = errors?.code?.[0] || errors?.code || 'Invalid coupon code'
      toast.error(typeof msg === 'string' ? msg : 'Invalid coupon code')
    } finally {
      setApplyingCoupon(false)
    }
  }

  const removeCoupon = () => {
    setCouponApplied(null)
    setCouponCode('')
    toast.success('Coupon removed')
  }

  return (
    <div className="container-pad py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Your Cart</h1>
          <p className="text-slate-400 text-sm mt-1">{totalItems} item{totalItems !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={clearCart} className="text-sm text-red-400 hover:text-red-600 font-medium transition-colors">
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map(item => <CartItem key={item.id} item={item} />)}

          <div className="mt-4">
            <Link to="/laptops" className="btn-ghost text-sm">
              ← Continue Shopping
            </Link>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sticky top-24">
            <h3 className="font-bold text-slate-900 text-lg mb-5">Order Summary</h3>

            {/* Coupon Code */}
            <div className="mb-5">
              <label className="text-sm font-semibold text-slate-700 mb-2 block flex items-center gap-1.5">
                <FiTag size={14} className="text-primary-700" /> Coupon Code
              </label>
              {couponApplied ? (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                  <div>
                    <span className="font-bold text-emerald-700 text-sm">{couponApplied.code}</span>
                    <p className="text-xs text-emerald-600 mt-0.5">{couponApplied.description || `Save ${formatPrice(couponApplied.discount_amount)}`}</p>
                  </div>
                  <button onClick={removeCoupon} className="text-red-400 hover:text-red-600 p-1"><FiX size={16} /></button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter code"
                    value={couponCode}
                    onChange={e => setCouponCode(e.target.value.toUpperCase())}
                    className="flex-1 px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 uppercase"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    disabled={applyingCoupon || !couponCode.trim()}
                    className="px-4 py-2.5 bg-primary-800 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors"
                  >
                    {applyingCoupon ? '...' : 'Apply'}
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-3 mb-5">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Subtotal ({totalItems} items)</span>
                <span className="font-semibold">{formatPrice(totalPrice)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-emerald-600 flex items-center gap-1"><FiPercent size={12} /> Coupon Discount</span>
                  <span className="font-semibold text-emerald-600">-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">GST (18%)</span>
                <span className="font-semibold">{formatPrice(gstAmount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Shipping</span>
                {shipping === 0
                  ? <span className="text-emerald-600 font-semibold">FREE</span>
                  : <span className="font-semibold">{formatPrice(shipping)}</span>
                }
              </div>
              {shipping > 0 && (
                <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-xs text-amber-700 flex items-center gap-2">
                  <FiTag size={13} />
                  Add {formatPrice(50000 - totalPrice)} more for free shipping!
                </div>
              )}
              <div className="border-t border-slate-100 pt-3 flex justify-between">
                <span className="font-bold text-slate-900">Total</span>
                <span className="font-extrabold text-xl text-primary-800">{formatPrice(grandTotal)}</span>
              </div>
            </div>

            <Link
              to="/checkout"
              state={{ coupon: couponApplied }}
              className="btn-primary w-full text-base py-4"
            >
              Proceed to Checkout <FiArrowRight size={18} />
            </Link>

            <div className="mt-4 space-y-2">
              {['100% Secure Checkout', 'Genuine Products', 'Free 7-day Returns'].map(b => (
                <p key={b} className="text-xs text-slate-400 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" /> {b}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
