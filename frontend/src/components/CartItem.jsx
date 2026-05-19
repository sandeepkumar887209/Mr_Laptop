import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { FiTrash2, FiMinus, FiPlus } from 'react-icons/fi'
import toast from 'react-hot-toast'

const PLACEHOLDER = 'https://placehold.co/80x60/e2e8f0/64748b?text=Laptop'

function formatPrice(p) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p)
}

export default function CartItem({ item }) {
  const { updateQuantity, removeFromCart } = useCart()

  const price = parseFloat(item.effective_price || item.price)
  const subtotal = price * item.quantity

  const handleRemove = () => {
    removeFromCart(item.id)
    toast.success('Item removed from cart')
  }

  return (
    <div className="flex gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-200">
      {/* Image */}
      <Link to={`/laptops/${item.slug}`} className="shrink-0">
        <div className="w-20 h-16 sm:w-24 sm:h-20 bg-slate-50 rounded-xl overflow-hidden border border-slate-100 flex items-center justify-center">
          <img
            src={item.primary_image || PLACEHOLDER}
            alt={item.name}
            className="w-full h-full object-contain p-1"
            onError={e => { e.target.src = PLACEHOLDER }}
          />
        </div>
      </Link>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-primary-700 uppercase tracking-wider mb-0.5">{item.brand}</p>
            <Link to={`/laptops/${item.slug}`} className="font-semibold text-sm text-slate-900 hover:text-primary-800 transition-colors line-clamp-2 leading-snug block">
              {item.name}
            </Link>
            {item.specs?.RAM && (
              <p className="text-xs text-slate-400 mt-1">{item.specs.RAM} · {item.specs.Storage}</p>
            )}
          </div>

          <button
            onClick={handleRemove}
            className="shrink-0 p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200"
            title="Remove item"
          >
            <FiTrash2 size={16} />
          </button>
        </div>

        <div className="flex items-center justify-between mt-3">
          {/* Quantity Controls */}
          <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1">
            <button
              onClick={() => updateQuantity(item.id, item.quantity - 1)}
              disabled={item.quantity <= 1}
              className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-200"
            >
              <FiMinus size={14} />
            </button>
            <span className="w-8 text-center text-sm font-semibold text-slate-800">{item.quantity}</span>
            <button
              onClick={() => updateQuantity(item.id, item.quantity + 1)}
              disabled={item.quantity >= 10}
              className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-200"
            >
              <FiPlus size={14} />
            </button>
          </div>

          {/* Price */}
          <div className="text-right">
            <p className="font-bold text-primary-800 text-base">{formatPrice(subtotal)}</p>
            {item.quantity > 1 && (
              <p className="text-xs text-slate-400">{formatPrice(price)} each</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
