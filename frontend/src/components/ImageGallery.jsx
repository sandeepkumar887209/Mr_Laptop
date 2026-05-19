import { useState } from 'react'
import { FiChevronLeft, FiChevronRight, FiZoomIn } from 'react-icons/fi'

const PLACEHOLDER = 'https://placehold.co/600x400/e2e8f0/64748b?text=No+Image'

export default function ImageGallery({ images = [], productName = '' }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [zoomed, setZoomed] = useState(false)

  const imgs = images.length > 0 ? images : [{ image: PLACEHOLDER, alt_text: productName }]
  const active = imgs[activeIndex]

  const prev = () => setActiveIndex(i => (i - 1 + imgs.length) % imgs.length)
  const next = () => setActiveIndex(i => (i + 1) % imgs.length)

  return (
    <div className="space-y-3">
      {/* Main Image */}
      <div
        className={`relative bg-slate-50 rounded-2xl overflow-hidden border border-slate-100 cursor-zoom-in ${zoomed ? 'cursor-zoom-out' : ''}`}
        onClick={() => setZoomed(!zoomed)}
        style={{ aspectRatio: '4/3' }}
      >
        <img
          src={active?.image || PLACEHOLDER}
          alt={active?.alt_text || productName}
          className={`w-full h-full object-contain p-4 transition-transform duration-500 ${zoomed ? 'scale-150' : 'scale-100'}`}
          onError={e => { e.target.src = PLACEHOLDER }}
        />

        {/* Zoom hint */}
        <div className="absolute bottom-3 right-3 bg-white/80 backdrop-blur-sm rounded-lg px-2 py-1 flex items-center gap-1 text-xs text-slate-500 pointer-events-none">
          <FiZoomIn size={13} />
          {zoomed ? 'Click to zoom out' : 'Click to zoom'}
        </div>

        {/* Navigation arrows (only when multiple images) */}
        {imgs.length > 1 && (
          <>
            <button
              onClick={e => { e.stopPropagation(); prev() }}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 hover:bg-white rounded-xl shadow flex items-center justify-center text-slate-700 hover:text-primary-800 transition-all duration-200"
            >
              <FiChevronLeft size={18} />
            </button>
            <button
              onClick={e => { e.stopPropagation(); next() }}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 hover:bg-white rounded-xl shadow flex items-center justify-center text-slate-700 hover:text-primary-800 transition-all duration-200"
            >
              <FiChevronRight size={18} />
            </button>
          </>
        )}

        {/* Image counter */}
        {imgs.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-slate-900/60 text-white text-xs px-2.5 py-1 rounded-full backdrop-blur-sm pointer-events-none">
            {activeIndex + 1} / {imgs.length}
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {imgs.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {imgs.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all duration-200 ${
                idx === activeIndex
                  ? 'border-primary-600 shadow-md'
                  : 'border-transparent hover:border-slate-300'
              }`}
            >
              <img
                src={img.image || PLACEHOLDER}
                alt={img.alt_text || `Image ${idx + 1}`}
                className="w-full h-full object-contain bg-slate-50 p-1"
                onError={e => { e.target.src = PLACEHOLDER }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
