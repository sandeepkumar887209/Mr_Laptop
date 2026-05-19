import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminGetProducts, adminDeleteProduct, adminCreateProduct, adminUpdateProduct, getCategories } from '../services/api'
import Spinner from '../components/Spinner'
import toast from 'react-hot-toast'
import { FiBox, FiPlus, FiEdit2, FiTrash2, FiSearch, FiShoppingCart, FiTag, FiTrendingUp, FiGrid, FiX, FiMessageSquare, FiSettings } from 'react-icons/fi'

function formatPrice(p) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p)
}

function ProductModal({ onClose, onSuccess, initialData = null }) {
  const [formData, setFormData] = useState({ 
    name: initialData?.name || '', 
    brand: initialData?.brand || '', 
    category: initialData?.category || '', 
    price: initialData?.price || '', 
    discount_price: initialData?.discount_price || '', 
    stock: initialData?.stock ?? '10', 
    description: initialData?.description || '', 
    condition_grade: initialData?.condition_grade || 'new', 
    warranty_months: initialData?.warranty_months ?? '12', 
    warranty_details: initialData?.warranty_details || '',
    specProcessor: initialData?.specs?.Processor || '', 
    specRam: initialData?.specs?.RAM || '', 
    specStorage: initialData?.specs?.Storage || '', 
    specDisplay: initialData?.specs?.Display || '', 
    specGraphics: initialData?.specs?.Graphics || '',
    is_active: initialData ? initialData.is_active : true, 
    is_featured: initialData ? initialData.is_featured : false 
  })
  const [images, setImages] = useState([])
  const [upgradeOptions, setUpgradeOptions] = useState(initialData?.upgrade_options || [])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    getCategories()
      .then(res => setCategories(res.data.results || res.data || []))
      .catch(console.error)
  }, [])

  const addUpgradeOption = () => {
    setUpgradeOptions([...upgradeOptions, { upgrade_type: 'ram', label: '', additional_price: '', is_default: false }])
  }
  const removeUpgradeOption = (idx) => {
    setUpgradeOptions(upgradeOptions.filter((_, i) => i !== idx))
  }
  const updateUpgradeOption = (idx, field, value) => {
    const updated = [...upgradeOptions]
    updated[idx][field] = value
    setUpgradeOptions(updated)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    const payload = new FormData()
    
    // Construct specs JSON
    const specs = {
      Processor: formData.specProcessor,
      RAM: formData.specRam,
      Storage: formData.specStorage,
      Display: formData.specDisplay,
      Graphics: formData.specGraphics
    }
    payload.append('specs', JSON.stringify(specs))

    // Append upgrade options
    payload.append('upgrade_options', JSON.stringify(upgradeOptions))

    // Append standard fields
    const excludeKeys = ['specProcessor', 'specRam', 'specStorage', 'specDisplay', 'specGraphics']
    Object.keys(formData).forEach(key => {
      if (!excludeKeys.includes(key)) {
        payload.append(key, formData[key])
      }
    })
    
    // Append images
    for (let i = 0; i < images.length; i++) {
      payload.append('images', images[i])
    }

    try {
      if (initialData) {
        const res = await adminUpdateProduct(initialData.id, payload)
        toast.success('Product updated successfully!')
        onSuccess(res.data.product)
      } else {
        const res = await adminCreateProduct(payload)
        toast.success('Product created successfully!')
        onSuccess(res.data.product)
      }
    } catch (err) {
      const fallback = `Failed to ${initialData ? 'update' : 'create'} product.`
      let rawError = err.message
      if (err.response?.data) {
        if (typeof err.response.data === 'string') {
          rawError = "HTML ERROR: " + err.response.data.substring(0, 100).replace(/<[^>]+>/g, ' ')
        } else {
          rawError = "JSON ERROR: " + JSON.stringify(err.response.data)
        }
      }
      toast.error(err.response?.data?.error || err.response?.data?.detail || `${fallback} | ${rawError}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-3xl shadow-2xl my-auto mt-10 mb-10">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white rounded-t-3xl z-10">
          <h2 className="text-xl font-bold text-slate-900">{initialData ? 'Edit Product' : 'Add New Product'}</h2>
          <button type="button" onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-colors"><FiX size={20} /></button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Basic Info */}
          <div>
            <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-1">Product Name</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="input-field" placeholder="e.g. ThinkPad X1 Carbon" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Brand</label>
                <input required type="text" value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} className="input-field" placeholder="e.g. Lenovo" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Category</label>
                <select required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="input-field">
                  <option value="">Select a Category...</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-1">Description</label>
                <textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="input-field min-h-[100px] resize-y" placeholder="Describe the product..." />
              </div>
            </div>
          </div>

          {/* Pricing & Inventory */}
          <div>
            <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Pricing & Inventory</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Base Price (₹)</label>
                <input required type="number" min="0" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="input-field" placeholder="0.00" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Discount Price (₹)</label>
                <input type="number" min="0" value={formData.discount_price} onChange={e => setFormData({...formData, discount_price: e.target.value})} className="input-field" placeholder="Optional" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Stock Available</label>
                <input required type="number" min="0" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Condition</label>
                <select value={formData.condition_grade} onChange={e => setFormData({...formData, condition_grade: e.target.value})} className="input-field">
                  <option value="new">Brand New</option>
                  <option value="like_new">Like New</option>
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Warranty (Months)</label>
                <input required type="number" min="0" value={formData.warranty_months} onChange={e => setFormData({...formData, warranty_months: e.target.value})} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Warranty Details</label>
                <input type="text" value={formData.warranty_details} onChange={e => setFormData({...formData, warranty_details: e.target.value})} className="input-field" placeholder="e.g. Manufacturer Warranty" />
              </div>
            </div>
          </div>

          {/* Specifications */}
          <div>
            <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Laptop Specifications</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Processor (CPU)</label>
                <input required type="text" value={formData.specProcessor} onChange={e => setFormData({...formData, specProcessor: e.target.value})} className="input-field" placeholder="e.g. Intel Core i7-1260P" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">RAM</label>
                <input required type="text" value={formData.specRam} onChange={e => setFormData({...formData, specRam: e.target.value})} className="input-field" placeholder="e.g. 16GB LPDDR5" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Storage</label>
                <input required type="text" value={formData.specStorage} onChange={e => setFormData({...formData, specStorage: e.target.value})} className="input-field" placeholder="e.g. 1TB NVMe SSD" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Display</label>
                <input required type="text" value={formData.specDisplay} onChange={e => setFormData({...formData, specDisplay: e.target.value})} className="input-field" placeholder="e.g. 14-inch FHD+ IPS" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-1">Graphics</label>
                <input required type="text" value={formData.specGraphics} onChange={e => setFormData({...formData, specGraphics: e.target.value})} className="input-field" placeholder="e.g. Intel Iris Xe Graphics" />
              </div>
            </div>
          </div>

          {/* Upgrade Options */}
          <div>
            <div className="flex items-center justify-between mb-4 border-b pb-2">
              <h3 className="text-lg font-bold text-slate-800">Upgrade Options</h3>
              <button type="button" onClick={addUpgradeOption} className="text-sm font-bold text-primary-600 hover:text-primary-800 flex items-center gap-1"><FiPlus size={16} /> Add Option</button>
            </div>
            
            {upgradeOptions.length === 0 ? (
              <p className="text-sm text-slate-500 italic">No upgrade options added. Click "Add Option" to offer RAM/SSD upgrades.</p>
            ) : (
              <div className="space-y-4">
                {upgradeOptions.map((opt, idx) => (
                  <div key={idx} className="flex flex-wrap md:flex-nowrap items-end gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100 relative group">
                    <div className="flex-1 min-w-[120px]">
                      <label className="block text-xs font-bold text-slate-600 mb-1">Type</label>
                      <select value={opt.upgrade_type} onChange={e => updateUpgradeOption(idx, 'upgrade_type', e.target.value)} className="input-field py-2 text-sm">
                        <option value="ram">RAM</option>
                        <option value="ssd">SSD</option>
                      </select>
                    </div>
                    <div className="flex-[2] min-w-[200px]">
                      <label className="block text-xs font-bold text-slate-600 mb-1">Label</label>
                      <input type="text" required value={opt.label} onChange={e => updateUpgradeOption(idx, 'label', e.target.value)} className="input-field py-2 text-sm" placeholder='e.g. "32GB RAM" or "2TB SSD"' />
                    </div>
                    <div className="flex-1 min-w-[120px]">
                      <label className="block text-xs font-bold text-slate-600 mb-1">Extra Price (₹)</label>
                      <input type="number" required min="0" value={opt.additional_price} onChange={e => updateUpgradeOption(idx, 'additional_price', e.target.value)} className="input-field py-2 text-sm" placeholder="+0.00" />
                    </div>
                    <div className="flex items-center justify-center pb-2">
                      <button type="button" onClick={() => removeUpgradeOption(idx)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Remove Option">
                        <FiTrash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Media & Visibility */}
          <div>
            <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Media & Visibility</h3>
            <div className="grid grid-cols-1 gap-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Product Images</label>
                <input type="file" multiple accept="image/*" onChange={e => setImages(e.target.files)} className="input-field file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100" />
              </div>
              <div className="flex gap-6 mt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={formData.is_active} onChange={e => setFormData({...formData, is_active: e.target.checked})} className="w-5 h-5 rounded border-slate-300 text-primary-600 focus:ring-primary-500" />
                  <span className="text-sm font-bold text-slate-700">Active (Visible on store)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={formData.is_featured} onChange={e => setFormData({...formData, is_featured: e.target.checked})} className="w-5 h-5 rounded border-slate-300 text-primary-600 focus:ring-primary-500" />
                  <span className="text-sm font-bold text-slate-700">Featured</span>
                </label>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex gap-3 sticky bottom-0 bg-white pb-2">
            <button type="button" onClick={onClose} className="flex-1 py-3 font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 btn-primary py-3">{loading ? 'Saving...' : initialData ? 'Save Changes' : 'Create Product'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)

  useEffect(() => {
    adminGetProducts()
      .then(res => setProducts(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return
    setDeleting(id)
    try {
      await adminDeleteProduct(id)
      setProducts(p => p.filter(x => x.id !== id))
      toast.success('Product deleted')
    } catch { toast.error('Failed to delete') }
    finally { setDeleting(null) }
  }

  const filtered = products.filter(p =>
    (p.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (p.brand || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-slate-50">
      {(showAddModal || editingProduct) && (
        <ProductModal 
          initialData={editingProduct}
          onClose={() => {
            setShowAddModal(false)
            setEditingProduct(null)
          }} 
          onSuccess={(savedProduct) => {
            if (editingProduct) {
              setProducts(products.map(p => p.id === savedProduct.id ? savedProduct : p))
            } else {
              setProducts([savedProduct, ...products])
            }
            setShowAddModal(false)
            setEditingProduct(null)
          }} 
        />
      )}

      {/* Admin Nav */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30">
        <div className="container-pad flex items-center gap-6 py-3">
          <h1 className="text-xl font-black text-slate-900 flex items-center gap-2"><FiGrid size={20} className="text-primary-700" /> Admin</h1>
          <nav className="hidden md:flex items-center gap-1">
            {[
              { to: '/admin/dashboard', label: 'Dashboard', icon: FiTrendingUp },
              { to: '/admin/products', label: 'Products', icon: FiBox },
              { to: '/admin/orders', label: 'Orders', icon: FiShoppingCart },
              { to: '/admin/coupons', label: 'Coupons', icon: FiTag },
              { to: '/admin/contact-messages', label: 'Messages', icon: FiMessageSquare },
              { to: '/admin/settings', label: 'Settings', icon: FiSettings },
            ].map(l => (
              <Link key={l.to} to={l.to} className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-primary-800 hover:bg-primary-50 rounded-lg transition-colors flex items-center gap-1.5">
                <l.icon size={14} /> {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <div className="container-pad py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Products</h2>
            <p className="text-slate-500 text-sm">{products.length} products total</p>
          </div>
          <button onClick={() => setShowAddModal(true)} className="btn-primary text-sm">
            <FiPlus size={16} /> Add Product
          </button>
        </div>

        {/* Search */}
        <div className="relative max-w-md mb-6">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
          />
        </div>

        {loading ? <Spinner text="Loading products..." /> : (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-500 uppercase tracking-wider border-b border-slate-100 bg-slate-50">
                    <th className="p-4">Product</th>
                    <th className="p-4">Brand</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Stock</th>
                    <th className="p-4">Sales</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(p => (
                    <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-10 bg-slate-50 rounded-lg overflow-hidden shrink-0">
                            <img src={p.primary_image || 'https://placehold.co/48x40/e2e8f0/64748b?text=N'} alt="" className="w-full h-full object-contain" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate max-w-[200px]">{p.name}</p>
                            <p className="text-xs text-slate-400">{p.category_name || 'Uncategorized'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-slate-700">{p.brand}</td>
                      <td className="p-4">
                        <span className="font-semibold">{formatPrice(p.discount_price || p.price)}</span>
                        {p.discount_price && <span className="block text-xs text-slate-400 line-through">{formatPrice(p.price)}</span>}
                      </td>
                      <td className="p-4">
                        <span className={`font-semibold ${p.stock <= 5 ? 'text-red-500' : 'text-slate-700'}`}>{p.stock}</span>
                      </td>
                      <td className="p-4 text-slate-500">{p.sales_count}</td>
                      <td className="p-4">
                        <div className="flex gap-1">
                          {p.is_featured && <span className="badge bg-accent-100 text-accent-700 text-xs">Featured</span>}
                          {p.is_active ? (
                            <span className="badge bg-emerald-100 text-emerald-700 text-xs">Active</span>
                          ) : (
                            <span className="badge bg-red-100 text-red-700 text-xs">Inactive</span>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1">
                          <button onClick={() => setEditingProduct(p)} className="p-2 text-slate-400 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-colors" title="Edit">
                            <FiEdit2 size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id, p.name)}
                            disabled={deleting === p.id}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-40"
                            title="Delete"
                          >
                            <FiTrash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-slate-400 text-sm">No products found.</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
