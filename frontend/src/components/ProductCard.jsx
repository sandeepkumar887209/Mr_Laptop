import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { FiShoppingCart, FiEye, FiZap } from 'react-icons/fi'
import { FaStar } from 'react-icons/fa'

const PLACEHOLDER = 'https://placehold.co/400x280/e2e8f0/64748b?text=No+Image'

function formatPrice(price) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
}

function getDiscount(price, discountPrice) {
  if (!discountPrice) return 0
  return Math.round(((price - discountPrice) / price) * 100)
}

export default function ProductCard({ product }) {
  const { addToCart, isInCart } = useCart()
  const { isAdmin } = useAuth()

  const inCart = isInCart(product.id)
  const discount = getDiscount(product.price, product.discount_price)

  const handleAddToCart = (e) => {
    e.preventDefault()
    if (product.stock === 0) return
    addToCart(product)
    toast.success(`${product.name} added to cart!`)
  }

  const ram = product.specs?.RAM || ''
  const storage = product.specs?.Storage || ''
  const processor = product.specs?.Processor || ''

  return (
    <Link to={`/laptops/${product.slug}`} className="block group">
      <div className="card h-full flex flex-col">
        {/* Image */}
        <div className="relative overflow-hidden bg-slate-50 aspect-[4/3]">
          <img
            src={product.primary_image || PLACEHOLDER}
            alt={product.name}
            className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-500"
            onError={e => { e.target.src = PLACEHOLDER }}
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {discount > 0 && (
              <span className="badge bg-red-500 text-white text-xs font-bold">
                -{discount}%
              </span>
            )}
            {product.is_featured && (
              <span className="badge bg-accent-500 text-white text-xs font-bold flex items-center gap-1">
                <FiZap size={10} /> Featured
              </span>
            )}
          </div>

          {product.stock === 0 && (
            <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center">
              <span className="bg-slate-800 text-white px-3 py-1 rounded-full text-sm font-semibold">
                Out of Stock
              </span>
            </div>
          )}

          {/* Quick View hover overlay */}
          <div className="absolute inset-0 bg-primary-900/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <span className="bg-white text-primary-800 px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
              <FiEye size={16} /> View Details
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col flex-1">
          {/* Brand */}
          <p className="text-xs font-semibold text-primary-700 uppercase tracking-wider mb-1">
            {product.brand}
          </p>

          {/* Name */}
          <h3 className="font-semibold text-slate-900 text-sm leading-snug mb-2 line-clamp-2 group-hover:text-primary-800 transition-colors">
            {product.name}
          </h3>

          {/* Key Specs */}
          {(ram || storage) && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {ram && <span className="badge badge-blue text-xs">{ram}</span>}
              {storage && <span className="badge bg-slate-100 text-slate-600 text-xs">{storage}</span>}
            </div>
          )}

          {processor && (
            <p className="text-xs text-slate-500 mb-3 line-clamp-1">{processor}</p>
          )}

          {/* Rating — static for now */}
          <div className="flex items-center gap-1 mb-3">
            {[1,2,3,4,5].map(s => (
              <FaStar key={s} size={12} className={s <= 4 ? 'text-accent-500' : 'text-slate-200'} />
            ))}
            <span className="text-xs text-slate-400 ml-1">(4.0)</span>
          </div>

          <div className="mt-auto">
            {/* Price */}
            <div className="flex items-baseline gap-2 mb-3">
              <span className="price-main">
                {formatPrice(product.effective_price || product.price)}
              </span>
              {product.discount_price && (
                <span className="price-old">{formatPrice(product.price)}</span>
              )}
            </div>

            {/* Add to Cart */}
            {isAdmin ? (
              <button
                disabled
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold bg-slate-100 text-slate-500 cursor-default"
              >
                Admin Mode
              </button>
            ) : (
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  product.stock === 0
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : inCart
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-primary-800 hover:bg-primary-700 text-white hover:-translate-y-0.5 active:translate-y-0'
                }`}
              >
                <FiShoppingCart size={16} />
                {product.stock === 0 ? 'Out of Stock' : inCart ? 'Added to Cart ✓' : 'Add to Cart'}
              </button>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
