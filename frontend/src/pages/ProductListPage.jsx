import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getProducts } from '../services/api'
import ProductCard from '../components/ProductCard'
import FilterSidebar from '../components/FilterSidebar'
import Spinner from '../components/Spinner'
import { FiSliders, FiX, FiSearch, FiGrid, FiList, FiChevronLeft, FiChevronRight } from 'react-icons/fi'

const SORT_OPTIONS = [
  { value: '-created_at', label: 'Newest First' },
  { value: 'price',       label: 'Price: Low to High' },
  { value: '-price',      label: 'Price: High to Low' },
  { value: '-sales_count', label: 'Best Selling' },
  { value: 'name',        label: 'Name A–Z' },
]

function formatPrice(p) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p)
}

export default function ProductListPage() {
  const [searchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [showMobileFilter, setShowMobileFilter] = useState(false)
  const [sort, setSort] = useState(searchParams.get('sort') || '-created_at')
  const [viewMode, setViewMode] = useState('grid')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filters, setFilters] = useState({
    brand:       searchParams.get('brand')      ? [searchParams.get('brand')]   : [],
    ram:         [],
    storage:     [],
    processor:   [],
    screen_size: [],
    condition:   [],
    min_price:   searchParams.get('min_price')  || '',
    max_price:   searchParams.get('max_price')  || '',
    search:      searchParams.get('search')     || '',
    category:    searchParams.get('category')   || '',
  })

  const fetchProducts = useCallback(() => {
    setLoading(true)
    const params = { sort, page }
    if (filters.brand?.length)       params.brand       = filters.brand.join(',')
    if (filters.ram?.length)         params.ram         = filters.ram.join(',')
    if (filters.storage?.length)     params.storage     = filters.storage.join(',')
    if (filters.processor?.length)   params.processor   = filters.processor.join(',')
    if (filters.screen_size?.length) params.screen_size = filters.screen_size.join(',')
    if (filters.condition?.length)   params.condition   = filters.condition.join(',')
    if (filters.min_price)           params.min_price   = filters.min_price
    if (filters.max_price)           params.max_price   = filters.max_price
    if (filters.search)              params.search      = filters.search
    if (filters.category)            params.category    = filters.category
    getProducts(params)
      .then(res => {
        const data = res.data
        setProducts(data.results || data)
        const count = data.count || (Array.isArray(data) ? data.length : 0)
        setTotal(count)
        setTotalPages(Math.ceil(count / 12) || 1)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [filters, sort, page])

  useEffect(() => { fetchProducts() }, [fetchProducts])
  useEffect(() => { setPage(1) }, [filters, sort])

  const clearFilters = () => setFilters({
    brand: [], ram: [], storage: [], processor: [], screen_size: [], condition: [],
    min_price: '', max_price: '', search: '', category: '',
  })

  const activeFilterCount =
    (filters.brand?.length || 0) +
    (filters.ram?.length || 0) +
    (filters.storage?.length || 0) +
    (filters.processor?.length || 0) +
    (filters.screen_size?.length || 0) +
    (filters.condition?.length || 0) +
    (filters.min_price ? 1 : 0) +
    (filters.max_price ? 1 : 0)

  return (
    <div className="container-pad py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-1">All Laptops</h1>
        <p className="text-slate-500 text-sm">
          {loading ? 'Loading…' : `${total} laptops found`}
          {filters.search && <span className="ml-1">for "<strong>{filters.search}</strong>"</span>}
          {filters.category && <span className="ml-1 capitalize">in <strong>{filters.category.replace(/-/g,' ')}</strong></span>}
        </p>
      </div>

      <div className="flex gap-8">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block w-64 shrink-0">
          <FilterSidebar filters={filters} onChange={setFilters} onClear={clearFilters} />
        </div>

        <div className="flex-1 min-w-0">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-3">
              <button onClick={() => setShowMobileFilter(true)} className="lg:hidden flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium">
                <FiSliders size={16} /> Filters
                {activeFilterCount > 0 && <span className="badge bg-primary-700 text-white">{activeFilterCount}</span>}
              </button>
              <div className="relative hidden sm:block">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                <input
                  type="text"
                  placeholder="Search..."
                  value={filters.search}
                  onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
                  className="pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white w-48"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* View Toggle */}
              <div className="hidden sm:flex items-center bg-slate-100 rounded-xl p-1 gap-0.5">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm text-primary-800' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  <FiGrid size={16} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm text-primary-800' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  <FiList size={16} />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-sm text-slate-500 hidden sm:block">Sort:</label>
                <select value={sort} onChange={e => setSort(e.target.value)} className="text-sm border border-slate-200 rounded-xl px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Active Tags */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap gap-2 mb-5">
              {filters.brand?.map(b => (
                <span key={b} className="flex items-center gap-1 badge badge-blue">
                  {b} <button onClick={() => setFilters(f => ({ ...f, brand: f.brand.filter(x => x !== b) }))}><FiX size={11} /></button>
                </span>
              ))}
              {filters.ram?.map(r => (
                <span key={r} className="flex items-center gap-1 badge bg-violet-100 text-violet-700">
                  {r} <button onClick={() => setFilters(f => ({ ...f, ram: f.ram.filter(x => x !== r) }))}><FiX size={11} /></button>
                </span>
              ))}
              {filters.processor?.map(p => (
                <span key={p} className="flex items-center gap-1 badge bg-cyan-100 text-cyan-700">
                  {p} <button onClick={() => setFilters(f => ({ ...f, processor: f.processor.filter(x => x !== p) }))}><FiX size={11} /></button>
                </span>
              ))}
              {filters.condition?.map(c => (
                <span key={c} className="flex items-center gap-1 badge bg-teal-100 text-teal-700">
                  {c} <button onClick={() => setFilters(f => ({ ...f, condition: f.condition.filter(x => x !== c) }))}><FiX size={11} /></button>
                </span>
              ))}
              {(filters.min_price || filters.max_price) && (
                <span className="flex items-center gap-1 badge bg-emerald-100 text-emerald-700">
                  ₹{filters.min_price||'0'} – ₹{filters.max_price||'∞'}
                  <button onClick={() => setFilters(f => ({ ...f, min_price: '', max_price: '' }))}><FiX size={11} /></button>
                </span>
              )}
              <button onClick={clearFilters} className="text-xs text-red-500 font-medium flex items-center gap-1"><FiX size={13} /> Clear All</button>
            </div>
          )}

          {loading ? <Spinner text="Loading laptops..." /> : products.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-slate-100">
              <FiSearch size={48} className="mx-auto text-slate-200 mb-4" />
              <h3 className="text-lg font-semibold text-slate-700 mb-2">No laptops found</h3>
              <p className="text-slate-400 text-sm mb-5">Try adjusting your filters</p>
              <button onClick={clearFilters} className="btn-primary text-sm">Clear Filters</button>
            </div>
          ) : (
            <>
              {/* Grid View */}
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {products.map(p => <ProductCard key={p.id} product={p} />)}
                </div>
              ) : (
                /* List View */
                <div className="space-y-4">
                  {products.map(p => (
                    <a key={p.id} href={`/laptops/${p.slug}`} className="flex gap-5 p-4 bg-white rounded-2xl border border-slate-100 hover:shadow-lg transition-all duration-300 group">
                      <div className="w-40 h-28 bg-slate-50 rounded-xl overflow-hidden shrink-0 flex items-center justify-center">
                        <img src={p.primary_image || 'https://placehold.co/400x280/e2e8f0/64748b?text=No+Image'} alt={p.name} className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-primary-700 uppercase tracking-wider">{p.brand}</p>
                        <h3 className="font-semibold text-slate-900 group-hover:text-primary-800 transition-colors line-clamp-1">{p.name}</h3>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {p.specs?.RAM && <span className="badge badge-blue text-xs">{p.specs.RAM}</span>}
                          {p.specs?.Storage && <span className="badge bg-slate-100 text-slate-600 text-xs">{p.specs.Storage}</span>}
                          {p.specs?.Processor && <span className="badge bg-cyan-50 text-cyan-700 text-xs">{p.specs.Processor}</span>}
                        </div>
                        <div className="flex items-baseline gap-2 mt-3">
                          <span className="text-xl font-extrabold text-primary-800">{formatPrice(p.effective_price || p.price)}</span>
                          {p.discount_price && <span className="text-sm text-slate-400 line-through">{formatPrice(p.price)}</span>}
                        </div>
                      </div>
                      <div className="hidden sm:flex flex-col items-end justify-between">
                        {p.stock > 0 ? (
                          <span className="badge badge-green text-xs">In Stock</span>
                        ) : (
                          <span className="badge badge-red text-xs">Out of Stock</span>
                        )}
                        {p.condition_grade && p.condition_grade !== 'new' && (
                          <span className="badge bg-amber-100 text-amber-700 text-xs capitalize">{p.condition_grade.replace('_', ' ')}</span>
                        )}
                      </div>
                    </a>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-2 rounded-xl border border-slate-200 hover:bg-primary-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <FiChevronLeft size={18} />
                  </button>
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                    let pageNum
                    if (totalPages <= 7) {
                      pageNum = i + 1
                    } else if (page <= 4) {
                      pageNum = i + 1
                    } else if (page >= totalPages - 3) {
                      pageNum = totalPages - 6 + i
                    } else {
                      pageNum = page - 3 + i
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPage(pageNum)}
                        className={`w-10 h-10 rounded-xl text-sm font-semibold transition-all duration-200 ${
                          page === pageNum
                            ? 'bg-primary-800 text-white shadow-md'
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-primary-50 hover:text-primary-800'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  })}
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="p-2 rounded-xl border border-slate-200 hover:bg-primary-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <FiChevronRight size={18} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {showMobileFilter && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setShowMobileFilter(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-80 bg-white overflow-y-auto shadow-2xl p-5">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-slate-900">Filters</h3>
              <button onClick={() => setShowMobileFilter(false)} className="p-1.5 hover:bg-slate-100 rounded-lg"><FiX size={20} /></button>
            </div>
            <FilterSidebar filters={filters} onChange={setFilters} onClear={clearFilters} />
            <button onClick={() => setShowMobileFilter(false)} className="btn-primary w-full mt-4">Apply Filters</button>
          </div>
        </div>
      )}
    </div>
  )
}
