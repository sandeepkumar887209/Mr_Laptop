import { useState } from 'react'
import { FiChevronDown, FiChevronUp, FiX } from 'react-icons/fi'

const BRANDS = ['Dell', 'HP', 'Lenovo', 'Apple', 'Asus', 'Acer', 'MSI', 'Samsung', 'Microsoft']
const RAM_OPTIONS = ['4GB', '8GB', '16GB', '32GB', '64GB']
const STORAGE_OPTIONS = ['256GB', '512GB', '1TB', '2TB']
const PROCESSOR_OPTIONS = ['Intel Core i3', 'Intel Core i5', 'Intel Core i7', 'Intel Core i9', 'AMD Ryzen 5', 'AMD Ryzen 7', 'AMD Ryzen 9', 'Apple M3']
const SCREEN_SIZE_OPTIONS = ['13"', '14"', '15.6"', '16"', '17"']
const CONDITION_OPTIONS = [
  { value: 'new', label: 'Brand New' },
  { value: 'like_new', label: 'Like New' },
  { value: 'excellent', label: 'Excellent' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
]

function Section({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-slate-100 pb-4 mb-4">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full text-sm font-semibold text-slate-800 mb-3 hover:text-primary-800 transition-colors"
      >
        {title}
        {open ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
      </button>
      {open && <div className="space-y-2">{children}</div>}
    </div>
  )
}

function CheckboxItem({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer group">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="w-4 h-4 rounded border-slate-300 text-primary-700 focus:ring-primary-500 cursor-pointer"
      />
      <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors">{label}</span>
    </label>
  )
}

export default function FilterSidebar({ filters, onChange, onClear }) {
  const toggle = (key, value) => {
    const current = filters[key] || []
    const next = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value]
    onChange({ ...filters, [key]: next })
  }

  const hasActiveFilters =
    (filters.brand?.length > 0) ||
    (filters.ram?.length > 0) ||
    (filters.storage?.length > 0) ||
    (filters.processor?.length > 0) ||
    (filters.screen_size?.length > 0) ||
    (filters.condition?.length > 0) ||
    filters.min_price || filters.max_price

  return (
    <aside className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sticky top-24">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-bold text-slate-900 text-base">Filters</h3>
        {hasActiveFilters && (
          <button
            onClick={onClear}
            className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 font-medium transition-colors"
          >
            <FiX size={13} /> Clear All
          </button>
        )}
      </div>

      {/* Price Range */}
      <Section title="Price Range">
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="text-xs text-slate-400 mb-1 block">Min (₹)</label>
            <input
              type="number"
              placeholder="0"
              value={filters.min_price || ''}
              onChange={e => onChange({ ...filters, min_price: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="flex-1">
            <label className="text-xs text-slate-400 mb-1 block">Max (₹)</label>
            <input
              type="number"
              placeholder="Any"
              value={filters.max_price || ''}
              onChange={e => onChange({ ...filters, max_price: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
        {/* Quick Price Ranges */}
        <div className="flex flex-wrap gap-1.5 mt-2">
          {[
            { label: 'Under ₹50k', min: '', max: '50000' },
            { label: '₹50k-1L', min: '50000', max: '100000' },
            { label: 'Above ₹1L', min: '100000', max: '' },
          ].map(r => (
            <button
              key={r.label}
              onClick={() => onChange({ ...filters, min_price: r.min, max_price: r.max })}
              className="text-xs px-2.5 py-1 rounded-full border border-slate-200 hover:border-primary-400 hover:text-primary-700 hover:bg-primary-50 transition-all duration-200"
            >
              {r.label}
            </button>
          ))}
        </div>
      </Section>

      {/* Brand */}
      <Section title="Brand">
        {BRANDS.map(brand => (
          <CheckboxItem
            key={brand}
            label={brand}
            checked={(filters.brand || []).includes(brand)}
            onChange={() => toggle('brand', brand)}
          />
        ))}
      </Section>

      {/* Processor */}
      <Section title="Processor" defaultOpen={false}>
        {PROCESSOR_OPTIONS.map(p => (
          <CheckboxItem
            key={p}
            label={p}
            checked={(filters.processor || []).includes(p)}
            onChange={() => toggle('processor', p)}
          />
        ))}
      </Section>

      {/* RAM */}
      <Section title="RAM">
        {RAM_OPTIONS.map(r => (
          <CheckboxItem
            key={r}
            label={r}
            checked={(filters.ram || []).includes(r)}
            onChange={() => toggle('ram', r)}
          />
        ))}
      </Section>

      {/* Storage */}
      <Section title="SSD / Storage" defaultOpen={false}>
        {STORAGE_OPTIONS.map(s => (
          <CheckboxItem
            key={s}
            label={s}
            checked={(filters.storage || []).includes(s)}
            onChange={() => toggle('storage', s)}
          />
        ))}
      </Section>

      {/* Screen Size */}
      <Section title="Screen Size" defaultOpen={false}>
        {SCREEN_SIZE_OPTIONS.map(s => (
          <CheckboxItem
            key={s}
            label={s}
            checked={(filters.screen_size || []).includes(s)}
            onChange={() => toggle('screen_size', s)}
          />
        ))}
      </Section>

      {/* Condition Grade */}
      <Section title="Condition" defaultOpen={false}>
        {CONDITION_OPTIONS.map(c => (
          <CheckboxItem
            key={c.value}
            label={c.label}
            checked={(filters.condition || []).includes(c.value)}
            onChange={() => toggle('condition', c.value)}
          />
        ))}
      </Section>
    </aside>
  )
}
