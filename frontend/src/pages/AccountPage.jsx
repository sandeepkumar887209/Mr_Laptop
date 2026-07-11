import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getMe, updateProfile, changePassword, getAddresses, createAddress, deleteAddress, getMyOrders, getWishlist, toggleWishlist, cancelOrder } from '../services/api'
import { useCart } from '../context/CartContext'
import Spinner from '../components/Spinner'
import toast from 'react-hot-toast'
import { FaStar } from 'react-icons/fa'
import {
  FiUser, FiPackage, FiHeart, FiMapPin, FiSettings, FiLogOut,
  FiEdit2, FiTrash2, FiPlus, FiCheck, FiShoppingCart, FiClock,
  FiTruck, FiX
} from 'react-icons/fi'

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

const STATUS_COLORS = {
  pending:'bg-amber-100 text-amber-700', confirmed:'bg-blue-100 text-blue-700',
  processing:'bg-violet-100 text-violet-700', shipped:'bg-cyan-100 text-cyan-700',
  delivered:'bg-emerald-100 text-emerald-700', cancelled:'bg-red-100 text-red-700',
}

const INDIA_STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi']

const SECTIONS = [
  { key: 'overview', label: 'Overview', icon: FiUser },
  { key: 'orders', label: 'My Orders', icon: FiPackage },
  { key: 'wishlist', label: 'Wishlist', icon: FiHeart },
  { key: 'addresses', label: 'Addresses', icon: FiMapPin },
  { key: 'settings', label: 'Settings', icon: FiSettings },
]

export default function AccountPage() {
  const { section = 'overview' } = useParams()
  const { user, setUser, logoutUser } = useAuth()
  const { addToCart } = useCart()
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(false)
  const [profileForm, setProfileForm] = useState({ first_name: user?.first_name || '', last_name: user?.last_name || '', phone: user?.phone || '', email: user?.email || '' })
  const [passForm, setPassForm] = useState({ old_password: '', new_password: '', confirm: '' })
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [addrForm, setAddrForm] = useState({ label:'Home', name:'', phone:'', address:'', city:'', state:'', pincode:'', is_default:false })
  const [cancelling, setCancelling] = useState(null)

  useEffect(() => {
    setLoading(true)
    if (section === 'orders') {
      getMyOrders().then(r=>setOrders(r.data||[])).catch(()=>setOrders([])).finally(()=>setLoading(false))
    } else if (section === 'wishlist') {
      getWishlist().then(r=>setWishlist(r.data||[])).catch(()=>setWishlist([])).finally(()=>setLoading(false))
    } else if (section === 'addresses') {
      getAddresses().then(r=>setAddresses(r.data||[])).catch(()=>setAddresses([])).finally(()=>setLoading(false))
    } else if (section === 'overview' || !section) {
      Promise.all([
        getMyOrders().catch(() => ({ data: [] })),
        getWishlist().catch(() => ({ data: [] })),
        getAddresses().catch(() => ({ data: [] }))
      ]).then(([ordersRes, wishlistRes, addressesRes]) => {
        setOrders(ordersRes.data || [])
        setWishlist(wishlistRes.data || [])
        setAddresses(addressesRes.data || [])
      }).finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [section])

  const handleProfileSave = async (e) => {
    e.preventDefault()
    try {
      const res = await updateProfile(profileForm)
      setUser(res.data)
      toast.success('Profile updated!')
    } catch { toast.error('Failed to update profile') }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (passForm.new_password !== passForm.confirm) return toast.error('Passwords do not match')
    try {
      await changePassword({ old_password: passForm.old_password, new_password: passForm.new_password })
      toast.success('Password changed!')
      setPassForm({ old_password:'', new_password:'', confirm:'' })
    } catch (err) { toast.error(err.response?.data?.error || 'Failed') }
  }

  const handleAddAddress = async (e) => {
    e.preventDefault()
    try {
      const res = await createAddress(addrForm)
      setAddresses(prev=>[...prev, res.data])
      setShowAddressForm(false)
      setAddrForm({ label:'Home', name:'', phone:'', address:'', city:'', state:'', pincode:'', is_default:false })
      toast.success('Address added!')
    } catch { toast.error('Failed to add address') }
  }

  const handleDeleteAddress = async (id) => {
    try {
      await deleteAddress(id)
      setAddresses(prev=>prev.filter(a=>a.id!==id))
      toast.success('Address removed')
    } catch { toast.error('Failed') }
  }

  const handleRemoveWishlist = async (productId) => {
    try {
      await toggleWishlist(productId)
      setWishlist(prev=>prev.filter(i=>i.product.id!==productId))
      toast.success('Removed from wishlist')
    } catch { toast.error('Failed') }
  }

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    setCancelling(orderId);
    try {
      await cancelOrder(orderId);
      toast.success('Order cancelled successfully.');
      // Refresh orders
      getMyOrders().then(r=>setOrders(r.data||[]));
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to cancel order.');
    } finally {
      setCancelling(null);
    }
  }

  return (
    <div className="container-pad py-8">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sticky top-24">
            {/* Profile card */}
            <div className="text-center mb-5 pb-5 border-b border-slate-100">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-700 to-primary-900 text-white rounded-full flex items-center justify-center font-black text-2xl mx-auto mb-3 shadow-md">
                {user?.first_name?.[0] || user?.username?.[0] || '?'}
              </div>
              <p className="font-bold text-slate-900">{user?.first_name ? `${user.first_name} ${user.last_name}` : user?.username}</p>
              <p className="text-xs text-slate-400">{user?.email}</p>
            </div>
            <nav className="space-y-1">
              {SECTIONS.map(s => (
                <Link
                  key={s.key}
                  to={`/account${s.key === 'overview' ? '' : `/${s.key}`}`}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${section === s.key ? 'bg-primary-50 text-primary-800 font-bold' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                >
                  <s.icon size={16} /> {s.label}
                </Link>
              ))}
              <button onClick={() => { logoutUser(); navigate('/') }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors mt-3 border-t border-slate-100 pt-3">
                <FiLogOut size={16} /> Sign Out
              </button>
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {loading ? <Spinner /> : (
            <>
              {/* ── Overview ─────────────────────────── */}
              {section === 'overview' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-extrabold text-slate-900">Welcome back, {user?.first_name || user?.username}! 👋</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { label:'Total Orders', value: orders.length || '—', icon: FiPackage, to:'/account/orders' },
                      { label:'Wishlist', value: wishlist.length || '—', icon: FiHeart, to:'/account/wishlist' },
                      { label:'Addresses', value: addresses.length || '—', icon: FiMapPin, to:'/account/addresses' },
                    ].map(c => (
                      <Link key={c.label} to={c.to} className="bg-white rounded-2xl border border-slate-100 p-4 hover:shadow-md transition-shadow">
                        <c.icon size={22} className="text-primary-700 mb-2" />
                        <p className="text-2xl font-black text-slate-900">{c.value}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{c.label}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Orders ───────────────────────────── */}
              {section === 'orders' && (
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900 mb-6">My Orders</h2>
                  {orders.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
                      <FiPackage size={40} className="mx-auto text-slate-200 mb-3"/>
                      <p className="text-slate-400">No orders yet. Start shopping!</p>
                      <Link to="/laptops" className="btn-primary mt-4 text-sm">Browse Laptops</Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.map(o=>(
                        <div key={o.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                            <div>
                              <p className="font-bold text-primary-800">{o.order_number}</p>
                              <p className="text-xs text-slate-400">Placed: {formatDateTime(o.created_at)}</p>
                              {o.status_history && o.status_history.length > 0 ? (
                                <div className="mt-2 text-xs text-slate-500">
                                  <p className="font-semibold text-slate-600 mb-0.5">Status History:</p>
                                  {o.status_history.map((h, i) => (
                                    <p key={i}>
                                      <span className="capitalize">{h.status}</span> at {formatDateTime(h.timestamp)}
                                    </p>
                                  ))}
                                </div>
                              ) : (
                                o.updated_at && o.updated_at !== o.created_at && (
                                  <p className="text-xs text-slate-400 mt-0.5">
                                    Last Updated: {formatDateTime(o.updated_at)}
                                  </p>
                                )
                              )}
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <div className="flex items-center gap-3">
                                <span className="font-extrabold text-lg text-slate-900">{formatPrice(o.total_amount)}</span>
                                <span className={`badge capitalize ${STATUS_COLORS[o.status]}`}>{o.status}</span>
                              </div>
                              {(o.status === 'pending' || o.status === 'confirmed') && (
                                <button 
                                  onClick={() => handleCancelOrder(o.id)}
                                  disabled={cancelling === o.id}
                                  className="px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                                >
                                  {cancelling === o.id ? 'Cancelling...' : 'Cancel Order'}
                                </button>
                              )}
                            </div>
                          </div>
                          <div className="border-t border-slate-50 pt-3 mt-3">
                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Items</h4>
                            {o.items?.map((it,i)=>(
                              <div key={i} className="flex justify-between text-sm py-1 border-b border-slate-50 last:border-0">
                                <span className="text-slate-600">
                                  {it.product_slug ? (
                                    <Link to={`/laptops/${it.product_slug}`} className="hover:text-primary-600 underline decoration-slate-300 underline-offset-2">
                                      {it.product_name}
                                    </Link>
                                  ) : (
                                    it.product_name
                                  )}
                                  <span className="text-slate-400"> ×{it.quantity}</span>
                                </span>
                                <span className="font-semibold">{formatPrice(it.price_at_purchase*it.quantity)}</span>
                              </div>
                            ))}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                              <div className="bg-slate-50 rounded-xl p-3">
                                <p className="text-xs text-slate-400">Subtotal</p>
                                <p className="font-semibold text-sm">{formatPrice(o.subtotal)}</p>
                              </div>
                              <div className="bg-slate-50 rounded-xl p-3">
                                <p className="text-xs text-slate-400">GST</p>
                                <p className="font-semibold text-sm">{formatPrice(o.gst_amount)}</p>
                              </div>
                              <div className="bg-slate-50 rounded-xl p-3">
                                <p className="text-xs text-slate-400">Shipping</p>
                                <p className="font-semibold text-sm">{parseFloat(o.shipping_amount) === 0 ? 'FREE' : formatPrice(o.shipping_amount)}</p>
                              </div>
                              <div className="bg-slate-50 rounded-xl p-3">
                                <p className="text-xs text-slate-400">Payment</p>
                                <p className="font-semibold text-sm uppercase">{o.payment_method}</p>
                              </div>
                            </div>
                            {o.coupon_code && (
                              <p className="text-xs text-emerald-600 mt-3">Coupon applied: <strong>{o.coupon_code}</strong> (-{formatPrice(o.discount_amount)})</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ── Wishlist ─────────────────────────── */}
              {section === 'wishlist' && (
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900 mb-6">My Wishlist</h2>
                  {wishlist.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
                      <FiHeart size={40} className="mx-auto text-slate-200 mb-3"/>
                      <p className="text-slate-400">Your wishlist is empty.</p>
                      <Link to="/laptops" className="btn-primary mt-4 text-sm">Browse Laptops</Link>
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                      {wishlist.map(item=>{
                        const p = item.product
                        return (
                          <div key={item.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                            <Link to={`/laptops/${p.slug}`}>
                              <div className="aspect-video bg-slate-50 overflow-hidden">
                                <img src={p.primary_image||'https://placehold.co/400x240/e2e8f0/64748b?text=Laptop'} alt={p.name} className="w-full h-full object-contain p-3"/>
                              </div>
                            </Link>
                            <div className="p-4">
                              <Link to={`/laptops/${p.slug}`} className="font-semibold text-sm text-slate-900 hover:text-primary-800 line-clamp-2 block mb-2">{p.name}</Link>
                              <p className="font-extrabold text-primary-800 text-lg mb-3">{formatPrice(p.effective_price||p.price)}</p>
                              <div className="flex gap-2">
                                <button onClick={()=>{ addToCart(p); toast.success('Added to cart!') }} className="flex-1 btn-primary text-xs py-2">
                                  <FiShoppingCart size={13}/> Cart
                                </button>
                                <button onClick={()=>handleRemoveWishlist(p.id)} className="p-2 text-red-400 hover:bg-red-50 rounded-xl border border-slate-200 transition-colors">
                                  <FiTrash2 size={14}/>
                                </button>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ── Addresses ────────────────────────── */}
              {section === 'addresses' && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-extrabold text-slate-900">My Addresses</h2>
                    <button onClick={()=>setShowAddressForm(!showAddressForm)} className="btn-primary text-sm">
                      {showAddressForm ? <><FiX size={15}/> Cancel</> : <><FiPlus size={15}/> Add Address</>}
                    </button>
                  </div>
                  {showAddressForm && (
                    <form onSubmit={handleAddAddress} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mb-6 space-y-4">
                      <h3 className="font-bold text-slate-900">New Address</h3>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-semibold text-slate-700 mb-1 block">Label</label>
                          <select value={addrForm.label} onChange={e=>setAddrForm(f=>({...f,label:e.target.value}))} className="input-field">
                            {['Home','Office','Other'].map(l=><option key={l}>{l}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-slate-700 mb-1 block">Full Name *</label>
                          <input required value={addrForm.name} onChange={e=>setAddrForm(f=>({...f,name:e.target.value}))} className="input-field" placeholder="Name"/>
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-slate-700 mb-1 block">Phone *</label>
                          <input required value={addrForm.phone} onChange={e=>setAddrForm(f=>({...f,phone:e.target.value}))} className="input-field" placeholder="Phone"/>
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-slate-700 mb-1 block">City *</label>
                          <input required value={addrForm.city} onChange={e=>setAddrForm(f=>({...f,city:e.target.value}))} className="input-field" placeholder="City"/>
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-slate-700 mb-1 block">State *</label>
                          <select required value={addrForm.state} onChange={e=>setAddrForm(f=>({...f,state:e.target.value}))} className="input-field">
                            <option value="">Select State</option>
                            {INDIA_STATES.map(s=><option key={s}>{s}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-slate-700 mb-1 block">Pincode *</label>
                          <input required maxLength={6} value={addrForm.pincode} onChange={e=>setAddrForm(f=>({...f,pincode:e.target.value}))} className="input-field" placeholder="560001"/>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-sm font-semibold text-slate-700 mb-1 block">Full Address *</label>
                          <textarea required rows={2} value={addrForm.address} onChange={e=>setAddrForm(f=>({...f,address:e.target.value}))} className="input-field resize-none" placeholder="House/Flat No., Street, Area"/>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={addrForm.is_default} onChange={e=>setAddrForm(f=>({...f,is_default:e.target.checked}))} className="rounded"/>
                            <span className="text-sm font-medium text-slate-700">Set as default address</span>
                          </label>
                        </div>
                      </div>
                      <button type="submit" className="btn-primary text-sm">Save Address</button>
                    </form>
                  )}
                  {addresses.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-2xl border border-slate-100">
                      <FiMapPin size={36} className="mx-auto text-slate-200 mb-3"/>
                      <p className="text-slate-400">No addresses saved yet.</p>
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-4">
                      {addresses.map(a=>(
                        <div key={a.id} className={`bg-white rounded-2xl border shadow-sm p-5 relative ${a.is_default?'border-primary-300':'border-slate-100'}`}>
                          {a.is_default && <span className="absolute top-3 right-3 badge bg-primary-100 text-primary-800 text-xs">Default</span>}
                          <p className="font-bold text-slate-900 mb-1 flex items-center gap-2"><FiMapPin size={14} className="text-primary-700"/> {a.label}</p>
                          <p className="text-sm text-slate-700">{a.name}</p>
                          <p className="text-sm text-slate-500">{a.phone}</p>
                          <p className="text-sm text-slate-500 mt-1">{a.address}, {a.city}, {a.state} - {a.pincode}</p>
                          <button onClick={()=>handleDeleteAddress(a.id)} className="mt-3 flex items-center gap-1 text-xs text-red-400 hover:text-red-600 font-medium">
                            <FiTrash2 size={12}/> Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ── Settings ─────────────────────────── */}
              {section === 'settings' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-extrabold text-slate-900">Account Settings</h2>
                  {/* Profile Update */}
                  <form onSubmit={handleProfileSave} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
                    <h3 className="font-bold text-slate-900">Profile Information</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-semibold text-slate-700 mb-1 block">First Name</label>
                        <input value={profileForm.first_name} onChange={e=>setProfileForm(f=>({...f,first_name:e.target.value}))} className="input-field" placeholder="First Name"/>
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-slate-700 mb-1 block">Last Name</label>
                        <input value={profileForm.last_name} onChange={e=>setProfileForm(f=>({...f,last_name:e.target.value}))} className="input-field" placeholder="Last Name"/>
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-slate-700 mb-1 block">Email</label>
                        <input type="email" value={profileForm.email} onChange={e=>setProfileForm(f=>({...f,email:e.target.value}))} className="input-field" placeholder="email@example.com"/>
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-slate-700 mb-1 block">Phone</label>
                        <input value={profileForm.phone} onChange={e=>setProfileForm(f=>({...f,phone:e.target.value}))} className="input-field" placeholder="Phone"/>
                      </div>
                    </div>
                    <button type="submit" className="btn-primary text-sm"><FiCheck size={15}/> Save Changes</button>
                  </form>

                  {/* Change Password */}
                  <form onSubmit={handlePasswordChange} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
                    <h3 className="font-bold text-slate-900">Change Password</h3>
                    <div>
                      <label className="text-sm font-semibold text-slate-700 mb-1 block">Current Password *</label>
                      <input type="password" required value={passForm.old_password} onChange={e=>setPassForm(f=>({...f,old_password:e.target.value}))} className="input-field" placeholder="••••••••"/>
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-slate-700 mb-1 block">New Password *</label>
                      <input type="password" required minLength={6} value={passForm.new_password} onChange={e=>setPassForm(f=>({...f,new_password:e.target.value}))} className="input-field" placeholder="Min 6 characters"/>
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-slate-700 mb-1 block">Confirm New Password *</label>
                      <input type="password" required value={passForm.confirm} onChange={e=>setPassForm(f=>({...f,confirm:e.target.value}))} className="input-field" placeholder="Repeat new password"/>
                    </div>
                    <button type="submit" className="btn-primary text-sm">Update Password</button>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
