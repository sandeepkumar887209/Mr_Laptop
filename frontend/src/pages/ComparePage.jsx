import { useState } from 'react'
import { Link } from 'react-router-dom'
import { compareProducts, getProducts } from '../services/api'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { FiSearch, FiX, FiPlus, FiArrowRight, FiShoppingCart, FiCheck, FiChevronDown, FiChevronUp } from 'react-icons/fi'
import { FaStar } from 'react-icons/fa'
import toast from 'react-hot-toast'

function formatPrice(p) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p)
}

const COMPARE_SPECS = ['Processor', 'RAM', 'Storage', 'Display', 'GPU', 'Battery', 'Weight', 'OS']

export default function ComparePage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [selectedIds, setSelectedIds] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [searching, setSearching] = useState(false)
  const [showAllSpecs, setShowAllSpecs] = useState(false)
  const { addToCart } = useCart()
  const { user } = useAuth()
  const isAdmin = user?.is_staff || user?.is_superuser

  const handleSearch = async (q) => {
    setSearchQuery(q)
    if (q.length < 2) { setSearchResults([]); return }
    setSearching(true)
    try {
      const res = await getProducts({ search: q, page_size: 6 })
      setSearchResults(res.data.results || res.data || [])
    } catch { setSearchResults([]) }
    finally { setSearching(false) }
  }

  const addProduct = async (product) => {
    if (selectedIds.includes(product.id) || selectedIds.length >= 4) return
    const newIds = [...selectedIds, product.id]
    setSelectedIds(newIds)
    setSearchQuery('')
    setSearchResults([])
    setLoading(true)
    try {
      const res = await compareProducts(newIds)
      setProducts(res.data)
    } catch { /* keep current */ }
    finally { setLoading(false) }
  }

  const removeProduct = async (id) => {
    const newIds = selectedIds.filter(i => i !== id)
    setSelectedIds(newIds)
    if (newIds.length === 0) { setProducts([]); return }
    setLoading(true)
    try {
      const res = await compareProducts(newIds)
      setProducts(res.data)
    } catch { /* keep current */ }
    finally { setLoading(false) }
  }

  const clearAll = () => {
    setSelectedIds([])
    setProducts([])
  }

  // Find the best (lowest) price among compared products
  const bestPrice = products.length > 0
    ? Math.min(...products.map(p => parseFloat(p.effective_price || p.price)))
    : null

  // Find the best (highest) rating
  const bestRating = products.length > 0
    ? Math.max(...products.map(p => parseFloat(p.average_rating || 0)))
    : null

  // Gather all unique spec keys from all products
  const allSpecKeys = [...new Set(products.flatMap(p => Object.keys(p.specs || {})))]
  const displaySpecs = showAllSpecs ? allSpecKeys : COMPARE_SPECS

  return (
    <div className="container-pad py-8">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Compare Laptops</h1>
          <p className="text-slate-500 text-sm mt-1">Select up to 4 laptops to compare specifications side by side</p>
        </div>
        {products.length > 0 && (
          <button onClick={clearAll} className="text-sm text-red-500 hover:text-red-700 font-semibold transition-colors">
            Clear All
          </button>
        )}
      </div>

      {/* Search to add */}
      <div className="mb-8 max-w-lg relative">
        <div className="relative">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search and add a laptop to compare..."
            value={searchQuery}
            onChange={e => handleSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white text-sm"
          />
          {searching && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
              <div className="w-5 h-5 border-2 border-primary-300 border-t-primary-700 rounded-full animate-spin" />
            </div>
          )}
        </div>
        {searchResults.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 max-h-72 overflow-y-auto">
            {searchResults.map(p => (
              <button
                key={p.id}
                onClick={() => addProduct(p)}
                disabled={selectedIds.includes(p.id)}
                className="w-full flex items-center gap-3 p-3 hover:bg-primary-50 transition-colors text-left disabled:opacity-40"
              >
                <img src={p.primary_image || 'https://placehold.co/60x40/e2e8f0/64748b?text=Laptop'} alt="" className="w-14 h-10 object-contain bg-slate-50 rounded-lg" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{p.name}</p>
                  <p className="text-xs text-slate-500">{p.brand} · {formatPrice(p.effective_price || p.price)}</p>
                </div>
                {selectedIds.includes(p.id) ? (
                  <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1"><FiCheck size={14} /> Added</span>
                ) : (
                  <FiPlus size={16} className="text-primary-700" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected Product Pills */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {products.map(p => (
            <span key={p.id} className="inline-flex items-center gap-2 bg-primary-50 text-primary-800 px-3 py-1.5 rounded-xl text-sm font-medium">
              {p.name}
              <button onClick={() => removeProduct(p.id)} className="hover:text-red-600 transition-colors">
                <FiX size={14} />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="text-center py-20">
          <div className="w-10 h-10 border-3 border-primary-200 border-t-primary-700 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-slate-400">Loading comparison...</p>
        </div>
      )}

      {/* Empty State */}
      {products.length === 0 && !loading && (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-100">
          <div className="w-20 h-20 bg-gradient-to-br from-primary-100 to-primary-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiSearch size={32} className="text-primary-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-700 mb-2">No laptops selected</h3>
          <p className="text-sm text-slate-400 mb-6">Search and add laptops above to start comparing</p>
          <Link to="/laptops" className="btn-secondary text-sm">Browse Laptops</Link>
        </div>
      )}

      {/* Comparison Table */}
      {products.length > 0 && !loading && (
        <div className="overflow-x-auto rounded-2xl border border-slate-100 shadow-sm bg-white">
          <table className="w-full">
            {/* Product Headers */}
            <thead>
              <tr>
                <th className="p-5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50/80 sticky left-0 z-10 w-44 backdrop-blur-sm">
                  Specification
                </th>
                {products.map(p => (
                  <th key={p.id} className="p-5 text-center bg-slate-50/80 min-w-[220px]">
                    <div className="relative">
                      <button
                        onClick={() => removeProduct(p.id)}
                        className="absolute -top-1 -right-1 w-6 h-6 bg-slate-200 hover:bg-red-100 text-slate-400 hover:text-red-600 rounded-full flex items-center justify-center transition-colors"
                      >
                        <FiX size={12} />
                      </button>
                      <Link to={`/laptops/${p.slug}`} className="block group">
                        <div className="w-36 h-28 bg-white rounded-xl border border-slate-100 p-2 mx-auto mb-3 group-hover:border-primary-300 group-hover:shadow-md transition-all">
                          <img
                            src={p.primary_image || 'https://placehold.co/200x140/e2e8f0/64748b?text=Laptop'}
                            alt={p.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <p className="text-sm font-bold text-slate-900 group-hover:text-primary-800 transition-colors line-clamp-2">{p.name}</p>
                      </Link>
                      <p className="text-xs text-slate-500 mt-1">{p.brand}</p>
                    </div>
                  </th>
                ))}
                {products.length < 4 && (
                  <th className="p-5 text-center bg-slate-50/80 min-w-[220px]">
                    <div
                      className="w-36 h-28 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center mx-auto mb-3 cursor-pointer hover:border-primary-300 hover:bg-primary-50/50 transition-all"
                      onClick={() => document.querySelector('input[type="text"]')?.focus()}
                    >
                      <FiPlus size={24} className="text-slate-300 mb-1" />
                      <span className="text-xs text-slate-400">Add</span>
                    </div>
                    <p className="text-sm text-slate-400">Add laptop</p>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {/* Price Row */}
              <tr className="border-t border-slate-100">
                <td className="p-4 text-sm font-bold text-slate-700 sticky left-0 bg-white z-10">Price</td>
                {products.map(p => {
                  const price = parseFloat(p.effective_price || p.price)
                  const isBest = products.length > 1 && price === bestPrice
                  return (
                    <td key={p.id} className="p-4 text-center">
                      <span className={`text-lg font-extrabold ${isBest ? 'text-emerald-600' : 'text-primary-800'}`}>
                        {formatPrice(price)}
                      </span>
                      {p.discount_price && (
                        <span className="block text-xs text-slate-400 line-through">{formatPrice(p.price)}</span>
                      )}
                      {isBest && <span className="block text-xs text-emerald-500 font-semibold mt-0.5">Best Price</span>}
                    </td>
                  )
                })}
                {products.length < 4 && <td />}
              </tr>

              {/* Rating */}
              <tr className="border-t border-slate-100 bg-slate-50/50">
                <td className="p-4 text-sm font-bold text-slate-700 sticky left-0 bg-slate-50/50 z-10">Rating</td>
                {products.map(p => {
                  const rating = parseFloat(p.average_rating || 0)
                  const isBest = products.length > 1 && rating > 0 && rating === bestRating
                  return (
                    <td key={p.id} className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map(s => (
                            <FaStar key={s} size={12} className={s <= Math.round(rating) ? 'text-accent-500' : 'text-slate-200'} />
                          ))}
                        </div>
                        <span className={`text-sm font-semibold ml-1 ${isBest ? 'text-emerald-600' : ''}`}>
                          {rating > 0 ? rating.toFixed(1) : '—'}
                        </span>
                      </div>
                      {p.review_count > 0 && <span className="text-xs text-slate-400">({p.review_count} reviews)</span>}
                      {isBest && <span className="block text-xs text-emerald-500 font-semibold mt-0.5">Top Rated</span>}
                    </td>
                  )
                })}
                {products.length < 4 && <td />}
              </tr>

              {/* Stock */}
              <tr className="border-t border-slate-100">
                <td className="p-4 text-sm font-bold text-slate-700 sticky left-0 bg-white z-10">Availability</td>
                {products.map(p => (
                  <td key={p.id} className="p-4 text-center">
                    {p.stock > 0 ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                        <FiCheck size={12} /> In Stock ({p.stock})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 px-2.5 py-1 rounded-full">
                        <FiX size={12} /> Out of Stock
                      </span>
                    )}
                  </td>
                ))}
                {products.length < 4 && <td />}
              </tr>

              {/* Spec Rows */}
              {displaySpecs.map((spec, i) => {
                // Highlight differences
                const values = products.map(p => p.specs?.[spec] || '—')
                const allSame = values.every(v => v === values[0])
                return (
                  <tr key={spec} className={`border-t border-slate-100 ${i % 2 === 0 ? 'bg-slate-50/50' : ''}`}>
                    <td className={`p-4 text-sm font-bold text-slate-700 sticky left-0 z-10 ${i % 2 === 0 ? 'bg-slate-50/80' : 'bg-white'}`}>
                      {spec}
                    </td>
                    {products.map(p => (
                      <td key={p.id} className="p-4 text-center text-sm text-slate-700 font-medium">
                        <span className={!allSame && products.length > 1 ? 'text-primary-800 font-semibold' : ''}>
                          {p.specs?.[spec] || '—'}
                        </span>
                      </td>
                    ))}
                    {products.length < 4 && <td />}
                  </tr>
                )
              })}

              {/* Show More/Less Specs Toggle */}
              {allSpecKeys.length > COMPARE_SPECS.length && (
                <tr className="border-t border-slate-100">
                  <td colSpan={products.length + 2} className="p-3 text-center">
                    <button
                      onClick={() => setShowAllSpecs(!showAllSpecs)}
                      className="text-sm text-primary-700 hover:text-primary-900 font-semibold flex items-center gap-1 mx-auto transition-colors"
                    >
                      {showAllSpecs ? (
                        <><FiChevronUp size={16} /> Show Less Specs</>
                      ) : (
                        <><FiChevronDown size={16} /> Show All Specs ({allSpecKeys.length})</>
                      )}
                    </button>
                  </td>
                </tr>
              )}

              {/* Condition */}
              <tr className="border-t border-slate-100">
                <td className="p-4 text-sm font-bold text-slate-700 sticky left-0 bg-white z-10">Condition</td>
                {products.map(p => (
                  <td key={p.id} className="p-4 text-center">
                    <span className="badge bg-emerald-100 text-emerald-700 capitalize">{(p.condition_grade || 'new').replace('_', ' ')}</span>
                  </td>
                ))}
                {products.length < 4 && <td />}
              </tr>

              {/* Warranty */}
              <tr className="border-t border-slate-100 bg-slate-50/50">
                <td className="p-4 text-sm font-bold text-slate-700 sticky left-0 bg-slate-50/80 z-10">Warranty</td>
                {products.map(p => (
                  <td key={p.id} className="p-4 text-center text-sm font-medium text-slate-700">
                    {p.warranty_months || 12} months
                  </td>
                ))}
                {products.length < 4 && <td />}
              </tr>

              {/* Action Row */}
              <tr className="border-t-2 border-slate-200">
                <td className="p-5 sticky left-0 bg-white z-10" />
                {products.map(p => (
                  <td key={p.id} className="p-5 text-center">
                    <div className="flex flex-col gap-2 items-center">
                      {!isAdmin && p.stock > 0 && (
                        <button
                          onClick={() => { addToCart(p); toast.success(`${p.name} added to cart!`) }}
                          className="btn-primary text-xs py-2.5 px-5 w-full max-w-[180px]"
                        >
                          <FiShoppingCart size={14} /> Add to Cart
                        </button>
                      )}
                      <Link to={`/laptops/${p.slug}`} className="btn-secondary text-xs py-2 px-4 w-full max-w-[180px]">
                        View Details <FiArrowRight size={14} />
                      </Link>
                    </div>
                  </td>
                ))}
                {products.length < 4 && <td />}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
