import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getFeaturedProducts, getLatestProducts, getBestDeals, getCategories } from '../services/api'
import { useStoreConfig } from '../context/StoreConfigContext'
import { DotLottieReact } from '@lottiefiles/dotlottie-react'
import ProductCard from '../components/ProductCard'
import Spinner from '../components/Spinner'
import {
  FiArrowRight, FiShield, FiTruck, FiRefreshCw, FiHeadphones,
  FiStar, FiZap, FiClock, FiPercent, FiAward
} from 'react-icons/fi'
import { FaStar } from 'react-icons/fa'

const BRANDS = [
  { name: 'Dell',    logo: 'https://upload.wikimedia.org/wikipedia/commons/4/48/Dell_Logo.svg' },
  { name: 'HP',      logo: 'https://upload.wikimedia.org/wikipedia/commons/a/ad/HP_logo_2012.svg' },
  { name: 'Lenovo',  logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b8/Lenovo_logo_2015.svg' },
  { name: 'Apple',   logo: 'https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg' },
  { name: 'Asus',    logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2e/ASUS_Logo.svg' },
  { name: 'Acer',    logo: 'https://upload.wikimedia.org/wikipedia/commons/0/00/Acer_2011.svg' },
]

const FEATURES = [
  { icon: FiTruck,      title: 'Free Delivery',      desc: 'Free shipping on orders above ₹50,000' },
  { icon: FiShield,     title: 'Genuine Products',   desc: '100% authentic laptops with warranty' },
  { icon: FiRefreshCw,  title: 'Easy Returns',       desc: '7-day hassle-free return policy' },
  { icon: FiHeadphones, title: '24/7 Support',       desc: 'Expert support always available' },
]

const HERO_SLIDES = [
  {
    tag: 'New Arrivals',
    title: 'Power Meets\nElegance',
    desc: 'Shop the latest premium laptops from top brands. Unbeatable prices, genuine products, and free delivery.',
    cta: 'Shop Collection',
    link: '/laptops',
    gradient: 'from-primary-950 via-primary-900 to-primary-800',
    accent: 'from-accent-500 to-accent-400',
  },
  {
    tag: 'Gaming Series',
    title: 'Dominate\nEvery Game',
    desc: 'RTX-powered gaming laptops at the best prices. High refresh rates, blazing performance, ultimate cooling.',
    cta: 'View Gaming Laptops',
    link: '/laptops?category=gaming-laptops',
    gradient: 'from-slate-950 via-slate-900 to-slate-800',
    accent: 'from-accent-600 to-accent-500',
  },
  {
    tag: 'Business Class',
    title: 'Work Smarter,\nAnywhere',
    desc: 'Ultra-light business laptops built for professionals. Enterprise security, all-day battery life.',
    cta: 'Explore Business Laptops',
    link: '/laptops?category=business-laptops',
    gradient: 'from-[#2c1313] via-primary-950 to-[#1f0d0d]',
    accent: 'from-accent-500 to-accent-400',
  },
]

const REVIEWS = []

function formatPrice(p) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p)
}

export default function HomePage() {
  const storeConfig = useStoreConfig()
  const [featured, setFeatured] = useState([])
  const [latest, setLatest] = useState([])
  const [deals, setDeals] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [heroIdx, setHeroIdx] = useState(0)
  const [reviewPage, setReviewPage] = useState(0)

  useEffect(() => {
    Promise.all([getFeaturedProducts(), getLatestProducts(), getBestDeals(), getCategories()])
      .then(([fp, lp, dp, cats]) => {
        setFeatured(fp.data.results || fp.data)
        setLatest(lp.data.results || lp.data)
        setDeals(dp.data.results || dp.data)
        setCategories(cats.data)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  // Auto-rotate hero
  useEffect(() => {
    const t = setInterval(() => setHeroIdx(i => (i + 1) % HERO_SLIDES.length), 5000)
    return () => clearInterval(t)
  }, [])

  const slide = HERO_SLIDES[heroIdx]
  const visibleReviews = REVIEWS.slice(reviewPage * 3, reviewPage * 3 + 3)

  return (
    <div>
      {/* ── Hero Banner ─────────────────────────────────────────────── */}
      <section className={`relative bg-gradient-to-br ${slide.gradient} text-white overflow-hidden transition-colors duration-1000 min-h-[95vh] flex items-center`}>

        {/* ── Animated Background ── */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Blobs */}
          <div className="absolute top-0 -left-20 w-[500px] h-[500px] bg-accent-500 rounded-full mix-blend-multiply filter blur-3xl opacity-15 animate-blob" />
          <div className="absolute bottom-0 left-40 w-[400px] h-[400px] bg-primary-400 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-4000" />
          <div className="absolute top-1/2 right-0 w-[300px] h-[300px] bg-accent-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000" />
          {/* Spinning rings */}
          <div className="absolute right-[3%] top-[5%] w-[560px] h-[560px] rounded-full border border-white/5 animate-spin-slow" />
          <div className="absolute right-[6%] top-[8%] w-[490px] h-[490px] rounded-full border border-accent-500/10 animate-spin-slow" style={{animationDirection:'reverse', animationDuration:'15s'}} />
          <div className="absolute right-[10%] top-[12%] w-[400px] h-[400px] rounded-full border border-white/5 animate-spin-slow" style={{animationDuration:'25s'}} />
          {/* Grid */}
          <div className="absolute inset-0 opacity-[0.04]" style={{backgroundImage:'linear-gradient(rgba(255,255,255,0.15) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.15) 1px,transparent 1px)',backgroundSize:'60px 60px'}} />
          {/* Horizontal light beam */}
          <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent-400/20 to-transparent" />
        </div>

        <div className="container-pad relative z-10 w-full py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center min-h-[85vh]">

            {/* ══ LEFT COLUMN ══ */}
            <div className="lg:col-span-5 flex flex-col items-start gap-0">

              {/* ── Logo Card ── */}
              <div className="mb-10 animate-logo-float">
                <div className="relative inline-block">
                  {/* Multi-layer glow */}
                  <div className="absolute -inset-4 rounded-[2rem] bg-accent-500/40 blur-2xl animate-glow-pulse" />
                  <div className="absolute -inset-2 rounded-[1.5rem] bg-accent-400/20 blur-lg" />
                  {/* Card */}
                  <div className="relative bg-white/15 backdrop-blur-2xl border-2 border-white/30 p-6 rounded-[1.5rem] shadow-2xl flex items-center gap-4">
                    {storeConfig?.logo ? (
                      <img
                        src={storeConfig.logo}
                        alt={storeConfig.name || 'Mr. Laptop'}
                        className="w-20 h-20 object-contain filter drop-shadow-xl"
                      />
                    ) : (
                      <div className="w-20 h-20 bg-gradient-to-br from-accent-400 to-accent-600 rounded-2xl flex items-center justify-center shadow-xl">
                        <span className="text-white font-black text-2xl">ML</span>
                      </div>
                    )}
                    <div>
                      <p className="text-white font-black text-xl leading-tight">{storeConfig?.name || 'Mr. Laptop'}</p>
                      <p className="text-accent-300 text-xs font-bold uppercase tracking-widest mt-1">Premium Laptops</p>
                      {/* Live indicator */}
                      <div className="flex items-center gap-2 mt-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)] animate-pulse" />
                        <span className="text-emerald-300 text-xs font-bold">Store Open</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Tag ── */}
              <div className="flex items-center gap-3 mb-4">
                <span className={`h-px w-16 bg-gradient-to-r ${slide.accent}`} />
                <span key={`tag-${heroIdx}`} className={`text-sm font-black tracking-[0.25em] uppercase text-transparent bg-clip-text bg-gradient-to-r ${slide.accent} animate-slide-in-left`}>
                  {slide.tag}
                </span>
              </div>

              {/* ── Title ── */}
              <h1 key={`title-${heroIdx}`} className="text-5xl sm:text-6xl md:text-[4.5rem] font-black leading-[1.0] tracking-tighter mb-5 whitespace-pre-line drop-shadow-2xl animate-slide-in-left">
                {slide.title}
              </h1>

              {/* ── Desc ── */}
              <p key={`desc-${heroIdx}`} className="text-base md:text-lg text-white/70 mb-8 max-w-sm leading-relaxed animate-slide-in-left" style={{animationDelay:'0.1s'}}>
                {slide.desc}
              </p>

              {/* ── Quick Stats ── */}
              <div key={`stats-${heroIdx}`} className="flex items-center gap-6 mb-8 animate-slide-in-left" style={{animationDelay:'0.2s'}}>
                {[
                  { value: '500+', label: 'Laptops' },
                  { value: '10k+', label: 'Customers' },
                  { value: '4.9★', label: 'Rating' },
                ].map(s => (
                  <div key={s.label} className="text-center">
                    <p className={`text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r ${slide.accent}`}>{s.value}</p>
                    <p className="text-white/50 text-xs uppercase tracking-wider font-bold">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* ── CTAs ── */}
              <div className="flex flex-wrap items-center gap-4 mb-8">
                <Link
                  to={slide.link}
                  className={`group relative inline-flex items-center gap-3 bg-gradient-to-r ${slide.accent} text-white font-black text-base px-8 py-4 rounded-2xl overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(245,158,11,0.6)]`}
                >
                  <span className="relative z-10">{slide.cta}</span>
                  <FiArrowRight size={20} className="relative z-10 transform group-hover:translate-x-2 transition-transform duration-300" />
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                </Link>
                <Link to="/contact" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-white/8 border border-white/20 hover:bg-white/15 hover:border-white/40 text-white font-bold text-base transition-all duration-300 backdrop-blur-sm">
                  Contact Us
                </Link>
              </div>

              {/* ── Slide Dots ── */}
              <div className="flex items-center gap-3">
                {HERO_SLIDES.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => setHeroIdx(i)}
                    className={`rounded-full transition-all duration-500 ease-out ${i === heroIdx ? 'w-12 h-2.5 bg-accent-400 shadow-[0_0_12px_rgba(251,191,36,0.9)]' : 'w-2.5 h-2.5 bg-white/25 hover:bg-white/50'}`}
                  />
                ))}
              </div>
            </div>

            {/* ══ RIGHT COLUMN — Lottie ══ */}
            <div className="lg:col-span-7 relative hidden lg:flex items-center justify-center">

              {/* Outer glow blob */}
              <div className={`absolute w-[550px] h-[550px] rounded-full bg-gradient-to-br ${slide.accent} opacity-10 blur-3xl`} />

              {/* Orbit rings */}
              <div className="absolute w-[460px] h-[460px] rounded-full border border-accent-400/25 animate-spin-slow" />
              <div className="absolute w-[370px] h-[370px] rounded-full border-2 border-dashed border-white/8 animate-spin-slow" style={{animationDirection:'reverse', animationDuration:'10s'}} />
              <div className="absolute w-[280px] h-[280px] rounded-full border border-accent-500/20 animate-spin-slow" style={{animationDuration:'8s'}} />

              {/* Orbit dots on outer ring */}
              <div className="absolute w-[460px] h-[460px] animate-spin-slow">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-accent-400 shadow-[0_0_10px_rgba(251,191,36,0.9)]" />
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-2 h-2 rounded-full bg-white/60" />
                <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-accent-300/80" />
                <div className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white/40" />
              </div>

              {/* Lottie Animation */}
              <div className="relative z-10 w-[560px] h-[460px]">
                <DotLottieReact
                  src="https://lottie.host/8c4d3f99-75ec-48f5-9991-cf5f1d00b615/etanHclXiq.lottie"
                  loop
                  autoplay
                  style={{ width: '100%', height: '100%' }}
                />

                {/* Badge — Latest Drop (bottom-left) */}
                <div className="absolute -bottom-4 -left-10 bg-white/12 backdrop-blur-2xl border border-white/25 rounded-2xl px-5 py-3.5 shadow-2xl animate-bounce-subtle flex items-center gap-3" style={{animationDelay:'1s'}}>
                  <div className="w-9 h-9 rounded-xl bg-accent-500/30 flex items-center justify-center shrink-0">
                    <FiZap size={18} className="text-accent-300" />
                  </div>
                  <div>
                    <p className="text-[10px] text-white/50 uppercase tracking-widest font-bold">Latest Drop</p>
                    <p className="text-white font-black text-sm leading-tight">{slide.tag}</p>
                  </div>
                </div>

                {/* Badge — Best Price (top-right) */}
                <div className={`absolute -top-4 -right-10 bg-gradient-to-r ${slide.accent} rounded-2xl px-5 py-3.5 shadow-2xl animate-bounce-subtle flex items-center gap-3`} style={{animationDelay:'0.5s'}}>
                  <div>
                    <p className="text-white font-black text-sm">Best Price ✓</p>
                    <p className="text-white/75 text-xs font-bold">Free Delivery</p>
                  </div>
                </div>

                {/* Badge — Warranty (top-left) */}
                <div className="absolute top-8 -left-12 bg-emerald-500/20 backdrop-blur-xl border border-emerald-400/30 rounded-2xl px-4 py-3 shadow-xl animate-bounce-subtle flex items-center gap-2" style={{animationDelay:'1.5s'}}>
                  <FiShield size={16} className="text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-white font-bold text-xs">1 Year Warranty</p>
                    <p className="text-emerald-300 text-[10px]">Official Brand</p>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── Feature Badges (Overlapping) ────────────────────────────── */}
      <section className="relative z-20 -mt-16 container-pad">
        <div className="glass rounded-3xl p-6 shadow-2xl shadow-primary-900/10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 rounded-2xl hover:bg-white/40 transition-colors group">
                <div className="w-14 h-14 bg-gradient-to-br from-primary-50 to-white rounded-2xl flex items-center justify-center shadow-sm shrink-0 group-hover:scale-110 transition-transform duration-300">
                  <f.icon size={26} className="text-primary-800" />
                </div>
                <div className="text-center sm:text-left">
                  <p className="text-base font-black text-slate-900 mb-1">{f.title}</p>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Laptops ──────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="container-pad">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="text-xs font-bold text-primary-700 uppercase tracking-widest">Hand-picked</span>
              <h2 className="section-title mt-1">Featured Laptops</h2>
            </div>
            <Link to="/laptops" className="btn-ghost text-sm hidden sm:flex">
              View All <FiArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <Spinner text="Loading featured laptops..." />
          ) : featured.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <p className="text-lg font-medium">No featured products yet.</p>
              <p className="text-sm mt-1">Add products via the admin panel.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featured.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── Latest Arrivals ───────────────────────────────────────── */}
      {latest.length > 0 && (
        <section className="py-20 bg-slate-50 relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.02] bg-[radial-gradient(#1e40af_1px,transparent_1px)] [background-size:24px_24px]" />
          <div className="container-pad relative z-10">
            <div className="flex items-end justify-between mb-10">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <FiClock size={16} className="text-emerald-600" />
                  <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Just Arrived</span>
                </div>
                <h2 className="section-title">Latest Arrivals</h2>
                <p className="section-subtitle mb-0">Fresh laptops just added to our collection</p>
              </div>
              <Link to="/laptops?sort=-created_at" className="btn-ghost text-sm hidden sm:flex">
                See All New <FiArrowRight size={16} />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {latest.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── Best Deals ────────────────────────────────────────────── */}
      {deals.length > 0 && (
        <section className="py-20 bg-white relative">
          <div className="container-pad">
            <div className="flex items-end justify-between mb-10">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <FiPercent size={16} className="text-red-500" />
                  <span className="text-xs font-bold text-red-500 uppercase tracking-widest">Save Big</span>
                </div>
                <h2 className="section-title">Best Deals</h2>
                <p className="section-subtitle mb-0">Incredible discounts on top laptops</p>
              </div>
              <Link to="/laptops?sort=price" className="btn-ghost text-sm hidden sm:flex">
                All Deals <FiArrowRight size={16} />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {deals.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── Shop by Brand ─────────────────────────────────────────── */}
      <section className="py-16 bg-slate-50 border-t border-slate-100">
        <div className="container-pad">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-3">Shop by Brand</h2>
            <p className="text-slate-500 font-medium">Top brands we carry — all genuine, all warrantied</p>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-6">
            {BRANDS.map(b => (
              <Link
                key={b.name}
                to={`/laptops?brand=${b.name}`}
                className="group bg-white rounded-2xl p-6 flex flex-col items-center gap-3 border border-slate-100 hover:border-primary-200 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <img src={b.logo} alt={b.name} className="h-8 object-contain grayscale group-hover:grayscale-0 opacity-50 group-hover:opacity-100 transition-all duration-300" />
                <span className="text-xs font-bold text-slate-400 group-hover:text-primary-800 transition-colors">{b.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ──────────────────────────────────────────────── */}
      {categories.length > 0 && (
        <section className="py-24 bg-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#800000_1px,transparent_1px)] [background-size:20px_20px]" />
          <div className="container-pad relative z-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
              <div>
                <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight mb-4">Shop by Category</h2>
                <p className="text-lg text-slate-500 font-medium">Find the perfect laptop engineered for your specific needs.</p>
              </div>
              <Link to="/laptops" className="inline-flex items-center gap-2 font-bold text-primary-800 hover:text-accent-600 transition-colors group">
                All Categories <FiArrowRight className="transform group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
              {categories.map(cat => (
                <Link
                  key={cat.id}
                  to={`/laptops?category=${cat.slug}`}
                  className="group relative bg-white rounded-3xl p-8 text-center border border-slate-100 hover:border-transparent hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative z-10">
                    <div className="w-16 h-16 bg-slate-50 group-hover:bg-primary-800 rounded-2xl flex items-center justify-center mx-auto mb-6 transition-colors duration-500 shadow-inner">
                      <FiZap size={28} className="text-primary-800 group-hover:text-white transition-colors duration-500" />
                    </div>
                    <p className="text-lg font-black text-slate-800 group-hover:text-primary-900 transition-colors">
                      {cat.name}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Customer Reviews ──────────────────────────────────────── */}
      {visibleReviews.length > 0 && (
        <section className="py-24 bg-slate-50 relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-64 h-64 bg-accent-100 rounded-full blur-[100px] opacity-50 pointer-events-none" />
          <div className="container-pad relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight mb-4">Customer Reviews</h2>
              <p className="text-lg text-slate-500 font-medium">Join thousands of satisfied professionals and gamers.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {visibleReviews.map(t => (
                <div key={t.name} className="bg-white rounded-3xl p-8 border border-slate-100 hover:shadow-xl hover:border-primary-200 transition-all duration-300 group">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <FaStar key={i} size={16} className={i < t.rating ? 'text-accent-500 drop-shadow-sm group-hover:scale-110 transition-transform' : 'text-slate-200'} style={{ transitionDelay: `${i * 50}ms` }} />
                      ))}
                    </div>
                    {t.verified && (
                      <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                        <FiAward size={11} /> Verified
                      </span>
                    )}
                  </div>
                  <p className="text-slate-700 text-lg leading-relaxed mb-8 italic font-medium">"{t.review}"</p>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-800 to-primary-600 text-white rounded-full flex items-center justify-center font-black text-lg shadow-md">
                      {t.name[0]}
                    </div>
                    <div>
                      <p className="font-black text-base text-slate-900">{t.name}</p>
                      <p className="text-sm font-semibold text-primary-700">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {REVIEWS.length > 3 && (
              <div className="flex justify-center gap-2 mt-10">
                {[0, 1].map(p => (
                  <button
                    key={p}
                    onClick={() => setReviewPage(p)}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${p === reviewPage ? 'bg-primary-800 scale-125' : 'bg-slate-300 hover:bg-slate-400'}`}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Warranty Banner ───────────────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="container-pad">
          <div className="relative bg-gradient-to-br from-emerald-50 to-teal-50 rounded-3xl p-10 md:p-14 overflow-hidden border border-emerald-100">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-200/30 rounded-full blur-[80px] translate-x-1/3 -translate-y-1/3" />
            <div className="relative z-10 grid md:grid-cols-2 gap-10 items-center">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <FiShield size={20} className="text-emerald-600" />
                  <span className="text-sm font-black text-emerald-700 uppercase tracking-widest">Peace of Mind</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-4 leading-tight">
                  Comprehensive Warranty on Every Laptop
                </h2>
                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                  Every laptop from Mr. Laptop comes with a minimum 1-year manufacturer warranty. We also offer extended warranty plans for complete peace of mind.
                </p>
                <Link to="/laptops" className="btn-primary bg-emerald-700 hover:bg-emerald-800">
                  Shop With Confidence <FiArrowRight size={18} />
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: '🛡️', title: '1-Year Warranty', desc: 'Standard manufacturer coverage' },
                  { icon: '🔧', title: 'Free Repairs', desc: 'Covered under warranty period' },
                  { icon: '📦', title: 'Easy Claims', desc: 'Hassle-free warranty process' },
                  { icon: '⭐', title: 'Extended Plans', desc: 'Up to 3 years protection' },
                ].map(item => (
                  <div key={item.title} className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border border-emerald-100/50">
                    <span className="text-2xl mb-2 block">{item.icon}</span>
                    <h4 className="font-bold text-slate-900 text-sm mb-1">{item.title}</h4>
                    <p className="text-xs text-slate-500">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ──────────────────────────────────────────────── */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900 to-primary-950">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent-500/20 rounded-full blur-[100px] translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary-500/20 rounded-full blur-[100px] -translate-x-1/2 translate-y-1/2" />
        </div>
        <div className="container-pad text-center relative z-10">
          <h2 className="text-4xl sm:text-5xl font-black mb-6 text-white drop-shadow-md">Ready to Find Your Perfect Laptop?</h2>
          <p className="text-white/80 text-lg md:text-xl mb-10 max-w-2xl mx-auto font-medium">
            Browse our full collection with filters by brand, specs and price to find exactly what you need.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/laptops" className="inline-flex items-center gap-2 bg-gradient-to-r from-accent-500 to-accent-400 hover:brightness-110 text-white font-bold text-lg px-10 py-4 rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              Shop All Laptops <FiArrowRight size={20} />
            </Link>
            <Link to="/compare" className="inline-flex items-center gap-2 bg-white/10 border border-white/20 hover:bg-white/20 text-white font-bold text-lg px-10 py-4 rounded-xl transition-all duration-300">
              Compare Laptops
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
