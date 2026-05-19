import { useState, useEffect } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { createOrder, getAddresses } from '../services/api'
import toast from 'react-hot-toast'
import { FiUser, FiMail, FiPhone, FiMapPin, FiShoppingBag, FiCheck, FiCreditCard, FiSmartphone, FiDollarSign } from 'react-icons/fi'

function formatPrice(p) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p)
}

const INDIA_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana',
  'Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur',
  'Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana',
  'Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi','Jammu and Kashmir','Ladakh',
  'Puducherry','Chandigarh','Andaman and Nicobar Islands','Dadra and Nagar Haveli','Lakshadweep',
]

const PAYMENT_METHODS = [
  { value: 'cod', label: 'Cash on Delivery', icon: FiDollarSign, desc: 'Pay when you receive your order' },
  { value: 'upi', label: 'UPI Payment', icon: FiSmartphone, desc: 'Google Pay, PhonePe, Paytm, etc.' },
  { value: 'card', label: 'Credit/Debit Card', icon: FiCreditCard, desc: 'Visa, Mastercard, Rupay' },
]

function Field({ label, icon: Icon, error, ...props }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1.5">{label}</label>
      <div className="relative">
        {Icon && <Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />}
        <input {...props} className={`input-field ${Icon ? 'pl-9' : ''} ${error ? 'input-error' : ''}`} />
      </div>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
}

export default function CheckoutPage() {
  const { cartItems, totalPrice, clearCart } = useCart()
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const couponFromCart = location.state?.coupon || null
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState({})
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [savedAddresses, setSavedAddresses] = useState([])

  useEffect(() => {
    if (isAuthenticated) {
      getAddresses().then(res => setSavedAddresses(res.data)).catch(() => {})
    }
  }, [isAuthenticated])

  const [form, setForm] = useState({
    name: user?.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : (user?.username || ''), 
    email: user?.email || '', 
    phone: user?.phone || '', 
    address: '', city: '', state: '', pincode: '', notes: '',
  })

  const selectAddress = (addr) => {
    setForm(f => ({
      ...f,
      name: addr.name,
      phone: addr.phone,
      address: addr.address,
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode
    }))
    setErrors({})
    toast.success(`Selected ${addr.label} address`)
  }

  const set = (key, val) => {
    setForm(f => ({ ...f, [key]: val }))
    if (errors[key]) setErrors(e => ({ ...e, [key]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim())    e.name    = 'Full name is required'
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email is required'
    if (!form.phone.trim() || form.phone.replace(/\D/g,'').length < 10) e.phone = 'Valid 10-digit phone is required'
    if (!form.address.trim()) e.address = 'Address is required'
    if (!form.city.trim())    e.city    = 'City is required'
    if (!form.state)          e.state   = 'State is required'
    if (!form.pincode.trim() || !/^\d{6}$/.test(form.pincode)) e.pincode = '6-digit pincode is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (cartItems.length === 0) return toast.error('Your cart is empty!')
    if (!validate()) return toast.error('Please fix the errors above.')

    setSubmitting(true)
    try {
      const payload = {
        ...form,
        payment_method: paymentMethod,
        coupon_code: couponFromCart?.code || '',
        items: cartItems.map(item => ({
          product_id: item.id,
          quantity: item.quantity,
          upgrades: item.selectedUpgrades || {},
        })),
      }
      const res = await createOrder(payload)
      clearCart()
      navigate('/order-confirmation', { state: { order: res.data.order } })
    } catch (err) {
      const apiErrors = err.response?.data?.errors || {}
      if (Object.keys(apiErrors).length) {
        setErrors(apiErrors)
        toast.error('Please check the form for errors.')
      } else {
        toast.error('Order failed. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (cartItems.length === 0) {
    return (
      <div className="container-pad py-20 text-center">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Your cart is empty</h2>
        <Link to="/laptops" className="btn-primary">Browse Laptops</Link>
      </div>
    )
  }

  const discountAmount = couponFromCart ? parseFloat(couponFromCart.discount_amount) : 0
  const shipping = totalPrice >= 50000 ? 0 : 999
  const taxable = totalPrice - discountAmount
  const gstAmount = Math.round(taxable * 18 / 100)
  const grandTotal = taxable + gstAmount + shipping

  return (
    <div className="container-pad py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">Checkout</h1>
        <p className="text-slate-400 text-sm mt-1">Fill in your details to place your order</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Info */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <h3 className="font-bold text-slate-900 mb-5 flex items-center gap-2">
                <FiUser size={18} className="text-primary-700" /> Personal Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Full Name *" icon={FiUser} placeholder="Rahul Sharma" value={form.name} onChange={e => set('name', e.target.value)} error={errors.name} />
                <Field label="Email Address *" icon={FiMail} type="email" placeholder="rahul@email.com" value={form.email} onChange={e => set('email', e.target.value)} error={errors.email} disabled={!!user?.email} />
                <Field label="Phone Number *" icon={FiPhone} type="tel" placeholder="98765 43210" value={form.phone} onChange={e => set('phone', e.target.value)} error={errors.phone} />
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <h3 className="font-bold text-slate-900 mb-5 flex items-center gap-2">
                <FiMapPin size={18} className="text-primary-700" /> Shipping Address
              </h3>
              
              {savedAddresses.length > 0 && (
                <div className="mb-6 border-b border-slate-100 pb-6">
                  <p className="text-sm font-semibold text-slate-700 mb-3">Or choose a saved address:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {savedAddresses.map(addr => (
                      <div 
                        key={addr.id} 
                        onClick={() => selectAddress(addr)}
                        className="p-3 border border-slate-200 rounded-xl cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition-colors"
                      >
                        <p className="font-bold text-sm text-slate-900 mb-1 flex items-center gap-1"><FiMapPin size={12} className="text-primary-600"/> {addr.label}</p>
                        <p className="text-xs text-slate-600 line-clamp-1">{addr.address}</p>
                        <p className="text-xs text-slate-500 mt-1">{addr.city}, {addr.state} - {addr.pincode}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Full Address *</label>
                  <textarea
                    rows={3}
                    placeholder="House/Flat No., Street, Area, Landmark"
                    value={form.address}
                    onChange={e => set('address', e.target.value)}
                    className={`input-field resize-none ${errors.address ? 'input-error' : ''}`}
                  />
                  {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address}</p>}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Field label="City *" placeholder="Bengaluru" value={form.city} onChange={e => set('city', e.target.value)} error={errors.city} />
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">State *</label>
                    <select value={form.state} onChange={e => set('state', e.target.value)} className={`input-field ${errors.state ? 'input-error' : ''}`}>
                      <option value="">Select State</option>
                      {INDIA_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    {errors.state && <p className="text-xs text-red-500 mt-1">{errors.state}</p>}
                  </div>
                  <Field label="Pincode *" placeholder="560001" maxLength={6} value={form.pincode} onChange={e => set('pincode', e.target.value)} error={errors.pincode} />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <h3 className="font-bold text-slate-900 mb-5 flex items-center gap-2">
                <FiCreditCard size={18} className="text-primary-700" /> Payment Method
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {PAYMENT_METHODS.map(pm => (
                  <button
                    key={pm.value}
                    type="button"
                    onClick={() => setPaymentMethod(pm.value)}
                    className={`p-4 rounded-2xl border-2 text-left transition-all duration-200 ${
                      paymentMethod === pm.value
                        ? 'border-primary-600 bg-primary-50 shadow-md'
                        : 'border-slate-200 hover:border-primary-300'
                    }`}
                  >
                    <pm.icon size={24} className={paymentMethod === pm.value ? 'text-primary-800' : 'text-slate-400'} />
                    <p className={`font-bold text-sm mt-2 ${paymentMethod === pm.value ? 'text-primary-800' : 'text-slate-700'}`}>
                      {pm.label}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">{pm.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <h3 className="font-bold text-slate-900 mb-4">Additional Notes <span className="text-slate-400 font-normal text-sm">(optional)</span></h3>
              <textarea
                rows={3}
                placeholder="Any special instructions for delivery or product preferences..."
                value={form.notes}
                onChange={e => set('notes', e.target.value)}
                className="input-field resize-none"
              />
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sticky top-24">
              <h3 className="font-bold text-slate-900 text-lg mb-5 flex items-center gap-2">
                <FiShoppingBag size={18} className="text-primary-700" /> Order Summary
              </h3>
              <div className="space-y-3 mb-5 max-h-56 overflow-y-auto pr-1">
                {cartItems.map(item => (
                  <div key={item.id} className="flex justify-between text-sm gap-2">
                    <span className="text-slate-600 line-clamp-2">{item.name} ×{item.quantity}</span>
                    <span className="font-semibold shrink-0">
                      {formatPrice(parseFloat(item.effective_price || item.price) * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-slate-100 pt-4 space-y-2 mb-5">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="font-semibold">{formatPrice(totalPrice)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-emerald-600">Coupon ({couponFromCart?.code})</span>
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
                    : <span className="font-semibold">{formatPrice(shipping)}</span>}
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-100">
                  <span className="font-bold text-slate-900">Grand Total</span>
                  <span className="font-extrabold text-xl text-primary-800">{formatPrice(grandTotal)}</span>
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full text-base py-4">
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Placing Order...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <FiCheck size={18} /> Place Order
                  </span>
                )}
              </button>

              <p className="text-center text-xs text-slate-400 mt-4">
                {paymentMethod === 'cod' ? 'Pay at the time of delivery.' : 'Payment details will be shared after order confirmation.'}
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
