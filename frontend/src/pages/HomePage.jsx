import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { getFeaturedProducts, getLatestProducts, getBestDeals, getCategories } from '../services/api'
import { useStoreConfig } from '../context/StoreConfigContext'
import ProductCard from '../components/ProductCard'
import Spinner from '../components/Spinner';

import {
  FiArrowRight, FiShield, FiTruck, FiRefreshCw, FiHeadphones,
  FiStar, FiZap, FiClock, FiPercent, FiAward,
  FiMonitor, FiTool, FiUsers, FiBox, FiCpu, FiCheckCircle,
  FiShoppingBag, FiLayers, FiChevronLeft, FiChevronRight
} from 'react-icons/fi'
import { FaStar, FaLaptop, FaHandshake, FaBuilding, FaWrench } from 'react-icons/fa'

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

const SERVICES = [
  {
    icon: FaLaptop,
    title: 'Laptop Sales',
    subtitle: 'Bulk & Individual',
    desc: 'We supply brand-new and certified refurbished laptops from all major brands — Dell, HP, Lenovo, Apple, Asus, and more. Whether you need a single laptop for personal use or bulk orders for your business, we have the best prices with genuine warranty.',
    highlights: ['New & Refurbished Models', 'Bulk Orders with Special Pricing', 'All Major Brands Available', 'Genuine Warranty on Every Unit'],
    color: 'from-amber-500 to-orange-600',
    dotColor: ['#f59e0b','#ea580c'],
    bgAccent: 'rgba(245,158,11,0.08)',
    glow: 'rgba(245,158,11,0.35)',
  },
  {
    icon: FaHandshake,
    title: 'Laptop Rental Services',
    subtitle: 'Flexible Plans',
    desc: 'Need laptops temporarily? We offer flexible rental solutions for corporate events, training sessions, project-based work, and more. Short-term or long-term — pick a plan that fits your timeline and budget.',
    highlights: ['Daily, Weekly & Monthly Plans', 'Pre-configured for Immediate Use', 'On-site Delivery & Setup', 'Ideal for Events & Training'],
    color: 'from-emerald-500 to-teal-600',
    dotColor: ['#10b981','#0d9488'],
    bgAccent: 'rgba(16,185,129,0.08)',
    glow: 'rgba(16,185,129,0.35)',
  },
  {
    icon: FaBuilding,
    title: 'Corporate IT Hardware Support',
    subtitle: 'Enterprise Solutions',
    desc: 'Complete IT hardware lifecycle management for businesses. From procurement and deployment to ongoing support and asset management — we\'re your dedicated IT hardware partner.',
    highlights: ['Hardware Procurement & Deployment', 'IT Asset Lifecycle Management', 'Dedicated Account Manager', 'AMC & Support Contracts'],
    color: 'from-blue-500 to-indigo-600',
    dotColor: ['#3b82f6','#4f46e5'],
    bgAccent: 'rgba(59,130,246,0.08)',
    glow: 'rgba(59,130,246,0.35)',
  },
  {
    icon: FaWrench,
    title: 'Upgradation & Maintenance',
    subtitle: 'Expert Service Center',
    desc: 'Breathe new life into your existing laptop. Our certified technicians handle RAM upgrades, SSD installations, OS setup, thermal paste replacement, screen repairs, battery replacement, and complete hardware diagnostics.',
    highlights: ['RAM & SSD Upgrades', 'OS Installation & Recovery', 'Screen & Battery Replacement', 'Full Hardware Diagnostics'],
    color: 'from-purple-500 to-violet-600',
    dotColor: ['#a855f7','#7c3aed'],
    bgAccent: 'rgba(139,92,246,0.08)',
    glow: 'rgba(139,92,246,0.35)',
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
  const [activeService, setActiveService] = useState(0)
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

  // Auto-rotate hero slides
  useEffect(() => {
    const t = setInterval(() => setActiveService(i => (i + 1) % SERVICES.length), 5000)
    return () => clearInterval(t)
  }, [activeService])

  const visibleReviews = REVIEWS.slice(reviewPage * 3, reviewPage * 3 + 3)
  const currentSlide = SERVICES[activeService]

  const goNext = () => setActiveService(i => (i + 1) % SERVICES.length)
  const goPrev = () => setActiveService(i => (i - 1 + SERVICES.length) % SERVICES.length)

  return (
    <div>

      {/* ═══════════════════════════════════════════════════════════════
          ██  HERO — Full-Screen Carousel  ██
          ═══════════════════════════════════════════════════════════════ */}
      <section className="relative min-h-[100vh] flex flex-col overflow-hidden" style={{background:'linear-gradient(135deg, #0a0a14 0%, #1a0000 50%, #0f0f1a 100%)'}}>

        {/* ── Per-slide colored ambient glow (changes with slide) ── */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden transition-all duration-1000">
          <div className="absolute -top-40 -left-40 w-[700px] h-[700px] rounded-full opacity-20 animate-hero-orb transition-all duration-1000" style={{background:`radial-gradient(circle, ${currentSlide.glow.replace('0.35','0.5')} 0%, transparent 70%)`}} />
          <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] rounded-full opacity-15 animate-hero-orb transition-all duration-1000" style={{background:`radial-gradient(circle, ${currentSlide.glow.replace('0.35','0.4')} 0%, transparent 70%)`, animationDelay:'3s'}} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full opacity-[0.07]" style={{background:`radial-gradient(circle, ${currentSlide.glow.replace('0.35','0.6')} 0%, transparent 60%)`}} />
          {/* Grid overlay */}
          <div className="absolute inset-0 opacity-[0.025]" style={{backgroundImage:'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize:'80px 80px'}} />
        </div>

        {/* ── Main Content ── */}
        <div className="relative z-10 flex-1 flex flex-col">

          {/* ▸ Top: Logo Bar (fixed across all slides) */}
          <div className="container-pad pt-6 pb-4">
            <div className="flex items-center gap-5">
              {/* Logo */}
              <div className="relative shrink-0">
                <div className="absolute -inset-2 rounded-2xl bg-gradient-to-br from-accent-500/25 to-primary-600/25 blur-xl opacity-80 animate-glow-pulse" />
                <div className="relative bg-white/[0.07] backdrop-blur-xl border border-white/20 rounded-2xl p-2 shadow-2xl">
                  {storeConfig?.logo ? (
                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-xl p-1.5 flex items-center justify-center">
                      <img src={storeConfig.logo} alt={storeConfig.name || 'Mr. Laptop'} className="w-full h-full object-contain" />
                    </div>
                  ) : (
                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-primary-800 to-primary-950 rounded-xl flex items-center justify-center border border-primary-700/50">
                      <div className="text-center">
                        <span className="text-accent-400 font-black text-xl block leading-none">Mr.</span>
                        <span className="text-white font-black text-[10px] tracking-widest uppercase block">Laptop</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              {/* Company name + pills */}
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-none mb-1.5">
                  {storeConfig?.name || 'Mr. Laptop'}
                </h2>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="bg-accent-500/15 text-accent-300 font-bold px-2 py-0.5 rounded-full border border-accent-500/25">New</span>
                  <span className="bg-emerald-500/15 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/25">Refurbished</span>
                  <span className="bg-blue-500/15 text-blue-300 font-bold px-2 py-0.5 rounded-full border border-blue-500/25">Rentals</span>
                  <span className="bg-purple-500/15 text-purple-300 font-bold px-2 py-0.5 rounded-full border border-purple-500/25">Services</span>
                </div>
              </div>
            </div>
          </div>

          {/* ▸ Slide Area */}
          <div className="flex-1 flex items-center">
            <div className="container-pad w-full py-8">
              <div className="relative" style={{minHeight:'420px'}}>
                {SERVICES.map((svc, i) => {
                  const isActive = activeService === i
                  return (
                    <div
                      key={svc.title}
                      className={`transition-all duration-700 ease-in-out ${isActive ? 'relative opacity-100 translate-y-0' : 'absolute inset-0 opacity-0 translate-y-8 pointer-events-none'}`}
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">

                        {/* ── Left: Text Content ── */}
                        <div className="lg:col-span-7 space-y-6">
                          {/* Slide tag */}
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${svc.color} flex items-center justify-center shadow-lg`}>
                              <svc.icon size={20} className="text-white" />
                            </div>
                            <div>
                              <span className="text-xs font-black tracking-[0.2em] uppercase text-white/30">
                                {String(i + 1).padStart(2, '0')} / {String(SERVICES.length).padStart(2, '0')}
                              </span>
                            </div>
                          </div>

                          {/* Title */}
                          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-[1.05] tracking-tight">
                            {svc.title}
                            <span className="block text-transparent bg-clip-text bg-gradient-to-r" style={{backgroundImage:`linear-gradient(90deg, ${svc.dotColor[0]}, ${svc.dotColor[1]})`}}>
                              {svc.subtitle}
                            </span>
                          </h1>

                          {/* Description */}
                          <p className="text-base sm:text-lg text-white/55 max-w-xl leading-relaxed font-medium">
                            {svc.desc}
                          </p>

                          {/* CTAs */}
                          <div className="flex flex-wrap gap-4 pt-1">
                            <Link
                              to="/laptops"
                              className="group relative inline-flex items-center gap-3 text-white font-black text-base px-8 py-4 rounded-2xl overflow-hidden transition-all duration-300 hover:scale-[1.03]"
                              style={{background:`linear-gradient(90deg, ${svc.dotColor[0]}, ${svc.dotColor[1]})`, boxShadow:`0 0 30px ${svc.glow}`}}
                            >
                              <span className="relative z-10">Shop Now</span>
                              <FiArrowRight size={20} className="relative z-10 transform group-hover:translate-x-2 transition-transform duration-300" />
                              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                            </Link>
                            <Link
                              to="/contact"
                              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-white/[0.06] border border-white/15 hover:bg-white/[0.12] hover:border-white/30 text-white font-bold text-base transition-all duration-300 backdrop-blur-sm"
                            >
                              <FiHeadphones size={18} /> Get a Quote
                            </Link>
                          </div>
                        </div>

                        {/* ── Right: Highlights Card ── */}
                        <div className="lg:col-span-5">
                          <div
                            className="rounded-3xl border border-white/10 backdrop-blur-xl p-8 relative overflow-hidden"
                            style={{background:`linear-gradient(135deg, ${svc.bgAccent} 0%, rgba(255,255,255,0.02) 100%)`}}
                          >
                            {/* Card glow */}
                            <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full blur-[60px] opacity-30 pointer-events-none" style={{background:`radial-gradient(circle, ${svc.glow.replace('0.35','0.6')} 0%, transparent 70%)`}} />

                            <div className="relative z-10">
                              <p className="text-xs font-black uppercase tracking-widest text-white/30 mb-6">What We Offer</p>
                              <div className="space-y-4">
                                {svc.highlights.map((h, hi) => (
                                  <div key={h} className="flex items-start gap-4 group/item">
                                    <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${svc.color} flex items-center justify-center shrink-0 shadow-md group-hover/item:scale-110 transition-transform duration-200`}>
                                      <FiCheckCircle size={14} className="text-white" />
                                    </div>
                                    <div>
                                      <p className="text-white font-bold text-sm leading-snug">{h}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {/* Stats row */}
                              <div className="grid grid-cols-3 gap-3 mt-8 pt-6 border-t border-white/[0.06]">
                                {[
                                  { val: '500+', label: 'In Stock' },
                                  { val: '10k+', label: 'Clients' },
                                  { val: '4.9★', label: 'Rating' },
                                ].map(s => (
                                  <div key={s.label} className="text-center">
                                    <p className="text-xl font-black leading-none mb-0.5" style={{color: svc.dotColor[0]}}>{s.val}</p>
                                    <p className="text-white/30 text-[10px] uppercase tracking-wider font-bold">{s.label}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* ▸ Bottom: Controls + Ticker */}
          <div className="border-t border-white/[0.06]">
            <div className="container-pad py-4">
              <div className="flex items-center justify-between gap-6">

                {/* Carousel Controls */}
                <div className="flex items-center gap-4">
                  {/* Prev / Next */}
                  <div className="flex items-center gap-1.5">
                    <button onClick={goPrev} className="w-9 h-9 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/[0.12] transition-all duration-200">
                      <FiChevronLeft size={16} />
                    </button>
                    <button onClick={goNext} className="w-9 h-9 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/[0.12] transition-all duration-200">
                      <FiChevronRight size={16} />
                    </button>
                  </div>

                  {/* Slide indicators */}
                  <div className="flex items-center gap-1.5">
                    {SERVICES.map((svc, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveService(i)}
                        className={`rounded-full transition-all duration-500 ${activeService === i ? 'w-8 h-2.5' : 'w-2.5 h-2.5 hover:scale-125'}`}
                        style={{
                          background: activeService === i ? `linear-gradient(90deg, ${svc.dotColor[0]}, ${svc.dotColor[1]})` : 'rgba(255,255,255,0.15)',
                          boxShadow: activeService === i ? `0 0 10px ${svc.glow}` : 'none',
                        }}
                      />
                    ))}
                  </div>

                  {/* Progress bar */}
                  <div className="hidden sm:block w-32 h-[3px] bg-white/10 rounded-full overflow-hidden">
                    <div
                      key={activeService}
                      className={`h-full rounded-full animate-carousel-progress-5s`}
                      style={{background:`linear-gradient(90deg, ${currentSlide.dotColor[0]}, ${currentSlide.dotColor[1]})`}}
                    />
                  </div>
                </div>

                {/* Brand ticker */}
                <div className="hidden md:flex items-center gap-6 overflow-hidden flex-1 ml-6">
                  <span className="text-white/15 text-[10px] font-bold uppercase tracking-widest shrink-0">Trusted by</span>
                  <div className="flex gap-8 items-center animate-hero-ticker">
                    {[...BRANDS, ...BRANDS].map((b, i) => (
                      <img key={`${b.name}-${i}`} src={b.logo} alt={b.name} className="h-5 object-contain opacity-20 hover:opacity-60 transition-opacity grayscale brightness-200 shrink-0" />
                    ))}
                  </div>
                </div>

              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ── Feature Badges (Overlapping) ────────────────────────────── */}
      <section className="relative z-20 -mt-1 container-pad">
        <div className="glass rounded-3xl p-6 shadow-2xl shadow-primary-900/10 -translate-y-8">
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
