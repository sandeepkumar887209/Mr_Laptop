import { useState } from 'react'
import { Link } from 'react-router-dom'
import { compareProducts, getProducts } from '../services/api'
import { FiSearch, FiX, FiPlus, FiArrowRight } from 'react-icons/fi'
import { FaStar } from 'react-icons/fa'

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

  return (
    <div className="container-pad py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">Compare Laptops</h1>
        <p className="text-slate-500 text-sm mt-1">Select up to 4 laptops to compare side by side</p>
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
                  <span className="text-xs text-slate-400">Added</span>
                ) : (
                  <FiPlus size={16} className="text-primary-700" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Empty State */}
      {products.length === 0 && !loading && (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-100">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiSearch size={32} className="text-slate-300" />
          </div>
          <h3 className="text-lg font-semibold text-slate-700 mb-2">No laptops selected</h3>
          <p className="text-sm text-slate-400 mb-6">Search and add laptops above to start comparing</p>
          <Link to="/laptops" className="btn-secondary text-sm">Browse Laptops</Link>
        </div>
      )}

      {/* Comparison Table */}
      {products.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            {/* Product Headers */}
            <thead>
              <tr>
                <th className="p-4 text-left text-sm font-bold text-slate-500 bg-slate-50 w-40">Specification</th>
                {products.map(p => (
                  <th key={p.id} className="p-4 text-center bg-slate-50 min-w-[200px]">
                    <button onClick={() => removeProduct(p.id)} className="absolute top-2 right-2 text-slate-400 hover:text-red-500">
                      <FiX size={14} />
                    </button>
                    <div className="relative">
                      <button onClick={() => removeProduct(p.id)} className="float-right text-slate-400 hover:text-red-500 p-1">
                        <FiX size={14} />
                      </button>
                      <Link to={`/laptops/${p.slug}`}>
                        <img src={p.primary_image || 'https://placehold.co/200x140/e2e8f0/64748b?text=Laptop'} alt={p.name} className="w-32 h-24 object-contain mx-auto mb-2" />
                        <p className="text-sm font-bold text-slate-900 hover:text-primary-800 transition-colors">{p.name}</p>
                      </Link>
                      <p className="text-xs text-slate-500 mt-1">{p.brand}</p>
                    </div>
                  </th>
                ))}
                {products.length < 4 && (
                  <th className="p-4 text-center bg-slate-50 min-w-[200px]">
                    <div className="w-32 h-24 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center mx-auto mb-2">
                      <FiPlus size={24} className="text-slate-300" />
                    </div>
                    <p className="text-sm text-slate-400">Add laptop</p>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {/* Price Row */}
              <tr className="border-t border-slate-100">
                <td className="p-4 text-sm font-bold text-slate-700">Price</td>
                {products.map(p => (
                  <td key={p.id} className="p-4 text-center">
                    <span className="text-lg font-extrabold text-primary-800">{formatPrice(p.effective_price || p.price)}</span>
                    {p.discount_price && <span className="block text-xs text-slate-400 line-through">{formatPrice(p.price)}</span>}
                  </td>
                ))}
                {products.length < 4 && <td />}
              </tr>
              {/* Rating */}
              <tr className="border-t border-slate-100 bg-slate-50/50">
                <td className="p-4 text-sm font-bold text-slate-700">Rating</td>
                {products.map(p => (
                  <td key={p.id} className="p-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <FaStar size={14} className="text-accent-500" />
                      <span className="text-sm font-semibold">{p.average_rating || '—'}</span>
                    </div>
                  </td>
                ))}
                {products.length < 4 && <td />}
              </tr>
              {/* Spec Rows */}
              {COMPARE_SPECS.map((spec, i) => (
                <tr key={spec} className={`border-t border-slate-100 ${i % 2 === 0 ? '' : 'bg-slate-50/50'}`}>
                  <td className="p-4 text-sm font-bold text-slate-700">{spec}</td>
                  {products.map(p => (
                    <td key={p.id} className="p-4 text-center text-sm text-slate-700 font-medium">
                      {p.specs?.[spec] || '—'}
                    </td>
                  ))}
                  {products.length < 4 && <td />}
                </tr>
              ))}
              {/* Condition */}
              <tr className="border-t border-slate-100">
                <td className="p-4 text-sm font-bold text-slate-700">Condition</td>
                {products.map(p => (
                  <td key={p.id} className="p-4 text-center">
                    <span className="badge bg-emerald-100 text-emerald-700 capitalize">{(p.condition_grade || 'new').replace('_',' ')}</span>
                  </td>
                ))}
                {products.length < 4 && <td />}
              </tr>
              {/* Warranty */}
              <tr className="border-t border-slate-100 bg-slate-50/50">
                <td className="p-4 text-sm font-bold text-slate-700">Warranty</td>
                {products.map(p => (
                  <td key={p.id} className="p-4 text-center text-sm font-medium text-slate-700">
                    {p.warranty_months || 12} months
                  </td>
                ))}
                {products.length < 4 && <td />}
              </tr>
              {/* Action Row */}
              <tr className="border-t border-slate-100">
                <td className="p-4" />
                {products.map(p => (
                  <td key={p.id} className="p-4 text-center">
                    <Link to={`/laptops/${p.slug}`} className="btn-primary text-xs py-2 px-4">
                      View Details <FiArrowRight size={14} />
                    </Link>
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
