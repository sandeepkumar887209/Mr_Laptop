import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { getProductBySlug, getSimilarProducts, getProductReviews, createReview, toggleWishlist, getWishlist } from '../services/api'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import ImageGallery from '../components/ImageGallery'
import ProductCard from '../components/ProductCard'
import Spinner from '../components/Spinner'
import toast from 'react-hot-toast'
import {
  FiShoppingCart, FiCheck, FiShield, FiCpu, FiHardDrive,
  FiMonitor, FiPackage, FiAward, FiStar, FiSend, FiHeart
} from 'react-icons/fi'
import { FaStar } from 'react-icons/fa'

function formatPrice(p) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p)
}

function getDiscount(price, disc) {
  if (!disc) return 0
  return Math.round(((price - disc) / price) * 100)
}

function formatSpecValue(val) {
  if (val === null || val === undefined) return '—'
  if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') return String(val)
  if (Array.isArray(val)) return val.map(formatSpecValue).join(', ')
  if (typeof val === 'object') return Object.entries(val).map(([k, v]) => `${k}: ${formatSpecValue(v)}`).join(' | ')
  return String(val)
}

export default function ProductDetailPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { addToCart, isInCart } = useCart()
  const { isAuthenticated, isAdmin, user } = useAuth()
  const [product, setProduct] = useState(null)
  const [similar, setSimilar] = useState([])
  const [reviews, setReviews] = useState([])
  const [reviewStats, setReviewStats] = useState({ average: 0, count: 0, distribution: {} })
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const [activeTab, setActiveTab] = useState('specs')
  const [selectedUpgrades, setSelectedUpgrades] = useState({})
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [reviewForm, setReviewForm] = useState({ customer_name: '', customer_email: '', rating: 5, title: '', comment: '' })
  const [submittingReview, setSubmittingReview] = useState(false)
  const [inWishlist, setInWishlist] = useState(false)

  useEffect(() => {
    setLoading(true)
    setSelectedUpgrades({})
    setQty(1)
    Promise.all([
      getProductBySlug(slug),
      getSimilarProducts(slug).catch(() => ({ data: [] })),
      getProductReviews(slug).catch(() => ({ data: { reviews: [], stats: { average: 0, count: 0, distribution: {} } } })),
    ])
      .then(([prodRes, simRes, revRes]) => {
        setProduct(prodRes.data)
        setSimilar(simRes.data.results || simRes.data || [])
        const revData = revRes.data
        setReviews(revData.reviews || [])
        setReviewStats(revData.stats || { average: 0, count: 0, distribution: {} })

        // Set default upgrades
        const defaults = {}
        ;(prodRes.data.upgrade_options || []).forEach(u => {
          if (u.is_default) defaults[u.upgrade_type] = u.id
        })
        setSelectedUpgrades(defaults)

        if (isAuthenticated) {
          getWishlist().then(res => {
            if (res.data.some(w => w.product.id === prodRes.data.id)) {
              setInWishlist(true)
            }
          }).catch(() => {})
        }
      })
      .catch(() => navigate('/laptops'))
      .finally(() => setLoading(false))
  }, [slug, isAuthenticated])

  useEffect(() => {
    if (isAuthenticated && user) {
      setReviewForm(f => ({ ...f, customer_name: user.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : user.username, customer_email: user.email }))
    }
  }, [isAuthenticated, user])

  if (loading) return <div className="container-pad py-16"><Spinner text="Loading product..." /></div>
  if (!product) return null

  const inCart = isInCart(product.id)
  const price = parseFloat(product.price)
  const discountPrice = product.discount_price ? parseFloat(product.discount_price) : null
  const basePrice = discountPrice || price
  const discount = getDiscount(price, discountPrice)

  // Calculate upgrade cost
  const upgradeOptions = product.upgrade_options || []
  let upgradeCost = 0
  Object.values(selectedUpgrades).forEach(ugId => {
    const ug = upgradeOptions.find(u => u.id === ugId)
    if (ug && !ug.is_default) upgradeCost += parseFloat(ug.additional_price)
  })
  const effectivePrice = basePrice + upgradeCost

  const handleAddToCart = () => {
    addToCart({ ...product, effective_price: effectivePrice, selectedUpgrades }, qty)
    toast.success(`${product.name} added to cart!`)
  }

  const handleBuyNow = () => {
    addToCart({ ...product, effective_price: effectivePrice, selectedUpgrades }, qty)
    navigate('/checkout')
  }

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to add to wishlist')
      navigate('/login', { state: { from: `/laptops/${slug}` } })
      return
    }
    try {
      const res = await toggleWishlist(product.id)
      setInWishlist(res.data.added)
      if (res.data.added) toast.success('Added to wishlist!')
      else toast.success('Removed from wishlist!')
    } catch {
      toast.error('Failed to update wishlist')
    }
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!reviewForm.comment.trim()) return toast.error('Please write a review.')
    setSubmittingReview(true)
    try {
      const res = await createReview(slug, reviewForm)
      if (res.data.success) {
        setReviews(prev => [res.data.review, ...prev])
        setReviewStats(s => ({ ...s, count: s.count + 1 }))
        setShowReviewForm(false)
        setReviewForm({ customer_name: '', customer_email: '', rating: 5, title: '', comment: '' })
        toast.success('Review submitted!')
      }
    } catch {
      toast.error('Failed to submit review.')
    } finally {
      setSubmittingReview(false)
    }
  }

  const displaySpecs = { ...(product.specs || {}) }
  Object.entries(selectedUpgrades).forEach(([type, ugId]) => {
    const ug = upgradeOptions.find(u => u.id === ugId)
    if (ug) {
      const targetKey = type === 'ram' ? 'ram' : type === 'ssd' ? 'storage' : type
      const actualKey = Object.keys(displaySpecs).find(k => k.toLowerCase() === targetKey) || (type === 'ram' ? 'RAM' : 'Storage')
      displaySpecs[actualKey] = ug.label
    }
  })
  const specEntries = Object.entries(displaySpecs)
  
  const ramUpgrades = upgradeOptions.filter(u => u.upgrade_type === 'ram')
  const ssdUpgrades = upgradeOptions.filter(u => u.upgrade_type === 'ssd')

  return (
    <div className="container-pad py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-400 mb-8">
        <Link to="/" className="hover:text-primary-700 transition-colors">Home</Link>
        <span>/</span>
        <Link to="/laptops" className="hover:text-primary-700 transition-colors">Laptops</Link>
        <span>/</span>
        <span className="text-slate-700 font-medium truncate max-w-xs">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">
        {/* Image Gallery */}
        <div>
          <ImageGallery images={product.images} productName={product.name} />
        </div>

        {/* Product Info */}
        <div className="space-y-5">
          {product.category && (
            <Link to={`/laptops?category=${product.category.slug}`} className="badge badge-blue text-xs">
              {product.category.name}
            </Link>
          )}

          <div>
            <p className="text-sm font-bold text-primary-700 uppercase tracking-widest mb-1">{product.brand}</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">{product.name}</h1>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2">
            <div className="flex gap-0.5">
              {[1,2,3,4,5].map(s => (
                <FaStar key={s} size={15} className={s <= Math.round(reviewStats.average || 0) ? 'text-accent-500' : 'text-slate-200'} />
              ))}
            </div>
            <span className="text-sm text-slate-500">
              {reviewStats.average || 0} ({reviewStats.count || 0} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="bg-primary-50 rounded-2xl p-4">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-primary-800">{formatPrice(effectivePrice)}</span>
              {(discountPrice || upgradeCost > 0) && (
                <>
                  {discountPrice && <span className="text-xl text-slate-400 line-through">{formatPrice(price)}</span>}
                  {discount > 0 && <span className="badge bg-red-500 text-white font-bold">-{discount}% OFF</span>}
                </>
              )}
            </div>
            {upgradeCost > 0 && (
              <p className="text-sm text-primary-700 font-medium mt-1">
                Includes +{formatPrice(upgradeCost)} for selected upgrades
              </p>
            )}
            {discountPrice && (
              <p className="text-sm text-emerald-600 font-medium mt-1">
                You save {formatPrice(price - discountPrice)} on this purchase!
              </p>
            )}
          </div>

          {/* Stock Status */}
          <div className="flex items-center gap-2">
            {product.stock > 0 ? (
              <>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-sm font-medium text-emerald-600">
                  In Stock {product.stock <= 5 && <span className="text-amber-500">(Only {product.stock} left!)</span>}
                </span>
              </>
            ) : (
              <>
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                <span className="text-sm font-medium text-red-500">Out of Stock</span>
              </>
            )}
            {product.condition_grade && product.condition_grade !== 'new' && (
              <span className="badge bg-amber-100 text-amber-700 ml-2 capitalize">{product.condition_grade.replace('_',' ')}</span>
            )}
          </div>

          {/* Key Specs */}
          {specEntries.length > 0 && (
            <div className="grid grid-cols-2 gap-2">
              {specEntries.slice(0, 4).map(([key, val]) => (
                <div key={key} className="bg-slate-50 rounded-xl p-3">
                  <p className="text-xs text-slate-400 font-medium mb-0.5">{key}</p>
                  <p className="text-sm font-semibold text-slate-800 leading-snug">{formatSpecValue(val)}</p>
                </div>
              ))}
            </div>
          )}

          {/* Upgrade Options */}
          {(ramUpgrades.length > 0 || ssdUpgrades.length > 0) && (
            <div className="space-y-4 border-t border-slate-100 pt-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <FiCpu size={16} className="text-primary-700" /> Upgrade Options
              </h3>
              {ramUpgrades.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">RAM</p>
                  <div className="flex flex-wrap gap-2">
                    {ramUpgrades.map(u => (
                      <button
                        key={u.id}
                        onClick={() => setSelectedUpgrades(s => ({ ...s, ram: u.id }))}
                        className={`px-3 py-2 rounded-xl text-sm font-medium border-2 transition-all duration-200 ${
                          selectedUpgrades.ram === u.id
                            ? 'border-primary-600 bg-primary-50 text-primary-800'
                            : 'border-slate-200 hover:border-primary-300 text-slate-600'
                        }`}
                      >
                        {u.label}
                        {!u.is_default && parseFloat(u.additional_price) > 0 && (
                          <span className="text-xs text-primary-600 ml-1">(+{formatPrice(u.additional_price)})</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {ssdUpgrades.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">SSD / Storage</p>
                  <div className="flex flex-wrap gap-2">
                    {ssdUpgrades.map(u => (
                      <button
                        key={u.id}
                        onClick={() => setSelectedUpgrades(s => ({ ...s, ssd: u.id }))}
                        className={`px-3 py-2 rounded-xl text-sm font-medium border-2 transition-all duration-200 ${
                          selectedUpgrades.ssd === u.id
                            ? 'border-primary-600 bg-primary-50 text-primary-800'
                            : 'border-slate-200 hover:border-primary-300 text-slate-600'
                        }`}
                      >
                        {u.label}
                        {!u.is_default && parseFloat(u.additional_price) > 0 && (
                          <span className="text-xs text-primary-600 ml-1">(+{formatPrice(u.additional_price)})</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quantity + Actions */}
          {product.stock > 0 && (
            isAdmin ? (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4 text-xs font-semibold">
                You are logged in as Administrator. Shopping cart and checkout operations are disabled for admin accounts.
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <label className="text-sm font-medium text-slate-700">Qty:</label>
                  <div className="flex items-center bg-slate-100 rounded-xl p-1">
                    <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white font-bold text-slate-700 transition-colors">−</button>
                    <span className="w-10 text-center text-sm font-bold">{qty}</span>
                    <button onClick={() => setQty(q => Math.min(10, q + 1))} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white font-bold text-slate-700 transition-colors">+</button>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button onClick={handleAddToCart} className={`flex-[2] flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 ${inCart ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'btn-secondary'}`}>
                    {inCart ? <><FiCheck /> Added to Cart</> : <><FiShoppingCart /> Add to Cart</>}
                  </button>
                  <button onClick={handleBuyNow} className="flex-[2] btn-primary py-3.5">
                    Buy Now
                  </button>
                  <button onClick={handleToggleWishlist} className={`flex-[1] flex items-center justify-center rounded-xl border-2 transition-colors ${inWishlist ? 'border-red-100 bg-red-50 text-red-500' : 'border-slate-200 hover:border-red-200 hover:bg-red-50 hover:text-red-500 text-slate-400'}`}>
                    <FiHeart size={20} className={inWishlist ? 'fill-current' : ''} />
                  </button>
                </div>
              </div>
            )
          )}

          {/* Warranty Details */}
          <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100">
            <div className="flex items-center gap-2 mb-2">
              <FiShield size={18} className="text-emerald-600" />
              <span className="font-bold text-emerald-800 text-sm">{product.warranty_months || 12} Months Warranty</span>
            </div>
            <p className="text-xs text-emerald-700 leading-relaxed">
              {product.warranty_details || 'This product comes with manufacturer warranty covering hardware defects.'}
            </p>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap gap-4 pt-2 border-t border-slate-100">
            {['Free Delivery', `${product.warranty_months || 12}M Warranty`, '7-Day Returns', 'Genuine Product'].map(b => (
              <span key={b} className="flex items-center gap-1.5 text-xs text-slate-500">
                <FiCheck size={13} className="text-emerald-500" /> {b}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs: Specs / Description / Reviews */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden mb-12">
        <div className="flex border-b border-slate-100 overflow-x-auto">
          {['specs', 'description', 'reviews'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-4 text-sm font-semibold capitalize transition-colors whitespace-nowrap ${activeTab === tab ? 'text-primary-800 border-b-2 border-primary-700 bg-primary-50' : 'text-slate-500 hover:text-slate-800'}`}
            >
              {tab === 'specs' ? 'Full Specifications' : tab === 'description' ? 'Description' : `Reviews (${reviewStats.count})`}
            </button>
          ))}
        </div>
        <div className="p-6">
          {activeTab === 'specs' ? (
            specEntries.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-0 divide-y sm:divide-y-0 divide-slate-50">
                {specEntries.map(([key, val], i) => (
                  <div key={key} className={`flex gap-4 py-3 px-2 ${i % 2 === 0 ? 'bg-slate-50/50' : 'bg-white'} rounded-lg`}>
                    <span className="text-sm font-semibold text-slate-500 w-32 shrink-0">{key}</span>
                    <span className="text-sm text-slate-800 font-medium">{formatSpecValue(val)}</span>
                  </div>
                ))}
              </div>
            ) : <p className="text-slate-400 text-sm">No specifications available.</p>
          ) : activeTab === 'description' ? (
            <p className="text-slate-600 leading-relaxed text-sm whitespace-pre-line">
              {product.description || 'No description available.'}
            </p>
          ) : (
            /* Reviews Tab */
            <div>
              {/* Review Stats */}
              <div className="flex flex-col sm:flex-row gap-8 mb-8 pb-8 border-b border-slate-100">
                <div className="text-center sm:text-left">
                  <p className="text-5xl font-black text-slate-900">{reviewStats.average || '0'}</p>
                  <div className="flex gap-0.5 justify-center sm:justify-start my-2">
                    {[1,2,3,4,5].map(s => <FaStar key={s} size={16} className={s <= Math.round(reviewStats.average) ? 'text-accent-500' : 'text-slate-200'} />)}
                  </div>
                  <p className="text-sm text-slate-500">{reviewStats.count} reviews</p>
                </div>
                <div className="flex-1 space-y-1.5">
                  {[5,4,3,2,1].map(star => {
                    const count = reviewStats.distribution?.[star] || 0
                    const pct = reviewStats.count ? (count / reviewStats.count) * 100 : 0
                    return (
                      <div key={star} className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 w-4">{star}★</span>
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-accent-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-slate-400 w-8">{count}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Write Review Button */}
              {!isAdmin && (
                <button onClick={() => setShowReviewForm(!showReviewForm)} className="btn-secondary text-sm mb-6">
                  <FiStar size={16} /> Write a Review
                </button>
              )}

              {/* Review Form */}
              {!isAdmin && showReviewForm && (
                <form onSubmit={handleReviewSubmit} className="bg-slate-50 rounded-2xl p-6 mb-8 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input placeholder="Your Name *" required value={reviewForm.customer_name} onChange={e => setReviewForm(f => ({ ...f, customer_name: e.target.value }))} className="input-field" disabled={isAuthenticated} />
                    <input type="email" placeholder="Email *" required value={reviewForm.customer_email} onChange={e => setReviewForm(f => ({ ...f, customer_email: e.target.value }))} className="input-field" disabled={isAuthenticated} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-2 block">Rating</label>
                    <div className="flex gap-1">
                      {[1,2,3,4,5].map(s => (
                        <button key={s} type="button" onClick={() => setReviewForm(f => ({ ...f, rating: s }))}>
                          <FaStar size={24} className={s <= reviewForm.rating ? 'text-accent-500' : 'text-slate-200'} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <input placeholder="Review Title (optional)" value={reviewForm.title} onChange={e => setReviewForm(f => ({ ...f, title: e.target.value }))} className="input-field" />
                  <textarea placeholder="Write your review... *" required rows={4} value={reviewForm.comment} onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))} className="input-field resize-none" />
                  <button type="submit" disabled={submittingReview} className="btn-primary text-sm">
                    <FiSend size={14} /> {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}

              {/* Reviews List */}
              {reviews.length === 0 ? (
                <p className="text-slate-400 text-sm">No reviews yet. Be the first to review!</p>
              ) : (
                <div className="space-y-6">
                  {reviews.map((r, i) => (
                    <div key={i} className="pb-6 border-b border-slate-100 last:border-0">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-primary-800 to-primary-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                            {r.customer_name?.[0] || '?'}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-sm">{r.customer_name}</p>
                            <div className="flex items-center gap-2">
                              <div className="flex gap-0.5">
                                {[1,2,3,4,5].map(s => <FaStar key={s} size={11} className={s <= r.rating ? 'text-accent-500' : 'text-slate-200'} />)}
                              </div>
                              {r.is_verified_purchase && (
                                <span className="flex items-center gap-1 text-xs font-bold text-emerald-600"><FiAward size={10} /> Verified</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs text-slate-400">
                          {new Date(r.created_at).toLocaleString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric',
                            hour: '2-digit', minute: '2-digit'
                          })}
                        </span>
                      </div>
                      {r.title && <p className="font-semibold text-slate-800 text-sm mb-1">{r.title}</p>}
                      <p className="text-sm text-slate-600 leading-relaxed">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Similar Products */}
      {similar.length > 0 && (
        <div className="mb-12">
          <h2 className="section-title mb-6">Similar Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {similar.slice(0, 4).map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  )
}
