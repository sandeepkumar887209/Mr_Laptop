import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getWishlist, toggleWishlist } from '../services/api'
import Spinner from '../components/Spinner'
import toast from 'react-hot-toast'
import { FiHeart, FiTrash2, FiShoppingCart, FiArrowRight, FiMail } from 'react-icons/fi'
import { useCart } from '../context/CartContext'

function formatPrice(p) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p)
}

export default function WishlistPage() {
  const [email, setEmail] = useState(() => localStorage.getItem('mr_laptop_email') || '')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const { addToCart } = useCart()

  const fetchWishlist = async () => {
    if (!email.trim()) return
    localStorage.setItem('mr_laptop_email', email)
    setLoading(true)
    try {
      const res = await getWishlist(email)
      setItems(res.data)
      setLoaded(true)
    } catch { toast.error('Failed to load wishlist') }
    finally { setLoading(false) }
  }

  const handleRemove = async (productId) => {
    try {
      await toggleWishlist(email, productId)
      setItems(prev => prev.filter(i => i.product.id !== productId))
      toast.success('Removed from wishlist')
    } catch { toast.error('Failed to remove') }
  }

  const handleAddToCart = (product) => {
    addToCart(product)
    toast.success(`${product.name} added to cart!`)
  }

  return (
    <div className="container-pad py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-3">
          <FiHeart className="text-red-500" /> My Wishlist
        </h1>
        <p className="text-slate-500 text-sm mt-1">Save your favourite laptops and buy them later</p>
      </div>

      {/* Email Lookup */}
      {!loaded && (
        <div className="max-w-md mx-auto text-center py-12">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiHeart size={32} className="text-red-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">View Your Wishlist</h2>
          <p className="text-slate-400 text-sm mb-6">Enter your email to see your saved items</p>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && fetchWishlist()}
                className="w-full pl-9 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
              />
            </div>
            <button onClick={fetchWishlist} disabled={!email.trim()} className="btn-primary px-6">View</button>
          </div>
        </div>
      )}

      {loading && <Spinner text="Loading wishlist..." />}

      {loaded && !loading && items.length === 0 && (
        <div className="text-center py-16">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiHeart size={32} className="text-slate-300" />
          </div>
          <h3 className="text-lg font-semibold text-slate-700 mb-2">Your wishlist is empty</h3>
          <p className="text-slate-400 text-sm mb-6">Browse our collection and add laptops to your wishlist</p>
          <Link to="/laptops" className="btn-primary">Browse Laptops <FiArrowRight size={16} /></Link>
        </div>
      )}

      {loaded && items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map(item => {
            const p = item.product
            return (
              <div key={item.id} className="card p-0 flex flex-col">
                <Link to={`/laptops/${p.slug}`} className="block">
                  <div className="relative bg-slate-50 aspect-[4/3] overflow-hidden">
                    <img src={p.primary_image || 'https://placehold.co/400x280/e2e8f0/64748b?text=Laptop'} alt={p.name} className="w-full h-full object-contain p-4" />
                  </div>
                </Link>
                <div className="p-4 flex flex-col flex-1">
                  <p className="text-xs font-semibold text-primary-700 uppercase tracking-wider">{p.brand}</p>
                  <Link to={`/laptops/${p.slug}`} className="font-semibold text-sm text-slate-900 hover:text-primary-800 line-clamp-2 mb-2 mt-1">{p.name}</Link>
                  <div className="mt-auto">
                    <span className="text-xl font-extrabold text-primary-800">{formatPrice(p.effective_price || p.price)}</span>
                    <div className="flex gap-2 mt-3">
                      <button onClick={() => handleAddToCart(p)} className="flex-1 btn-primary text-xs py-2.5">
                        <FiShoppingCart size={14} /> Add to Cart
                      </button>
                      <button onClick={() => handleRemove(p.id)} className="p-2.5 rounded-xl border border-slate-200 text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
