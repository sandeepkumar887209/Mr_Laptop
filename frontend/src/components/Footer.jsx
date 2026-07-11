import { Link } from 'react-router-dom'
import {
  FiMonitor, FiPhone, FiMail, FiMapPin,
  FiFacebook, FiInstagram, FiTwitter, FiYoutube, FiLinkedin
} from 'react-icons/fi'
import { useStoreConfig } from '../context/StoreConfigContext'

export default function Footer() {
  const config = useStoreConfig()
  const year = new Date().getFullYear()

  const quickLinks = [
    { to: '/', label: 'Home' },
    { to: '/laptops', label: 'All Laptops' },
    { to: '/laptops?category=gaming-laptops', label: 'Gaming Laptops' },
    { to: '/laptops?category=business-laptops', label: 'Business Laptops' },
    { to: '/laptops?category=ultrabooks', label: 'Ultrabooks' },
  ]

  const brands = ['Dell', 'HP', 'Lenovo', 'Apple', 'Asus', 'Acer', 'MSI']

  return (
    <footer className="bg-primary-900 text-primary-100">
      {/* Main Footer */}
      <div className="container-pad py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4 group">
              <div className="w-20 h-20 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                <img src={config?.logo || "/logo.png"} alt={config?.name || "Mr. Laptop"} className="w-full h-full object-contain filter brightness-0 invert opacity-90" />
              </div>
              <span className="text-2xl font-black text-white tracking-tight">
                {config?.name || "Mr. Laptop"}
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400 mb-5">
              Your trusted destination for premium laptops. Best deals, genuine products, and expert support.
            </p>
            <div className="flex gap-3">
              {config?.facebook && (
                <a href={config.facebook} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-primary-700 flex items-center justify-center transition-colors duration-200">
                  <FiFacebook size={16} />
                </a>
              )}
              {config?.instagram && (
                <a href={config.instagram} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-primary-700 flex items-center justify-center transition-colors duration-200">
                  <FiInstagram size={16} />
                </a>
              )}
              {config?.twitter && (
                <a href={config.twitter} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-primary-700 flex items-center justify-center transition-colors duration-200">
                  <FiTwitter size={16} />
                </a>
              )}
              {config?.linkedin && (
                <a href={config.linkedin} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-primary-700 flex items-center justify-center transition-colors duration-200">
                  <FiLinkedin size={16} />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2.5">
              {quickLinks.map(link => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-slate-400 hover:text-white transition-colors duration-200 flex items-center gap-1.5 group"
                  >
                    <span className="w-1 h-1 rounded-full bg-primary-500 group-hover:bg-accent-400 transition-colors" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Brands */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Shop by Brand</h4>
            <ul className="space-y-2.5">
              {brands.map(brand => (
                <li key={brand}>
                  <Link
                    to={`/laptops?brand=${brand}`}
                    className="text-sm text-slate-400 hover:text-white transition-colors duration-200 flex items-center gap-1.5 group"
                  >
                    <span className="w-1 h-1 rounded-full bg-primary-500 group-hover:bg-accent-400 transition-colors" />
                    {brand}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Contact Us</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-slate-400">
                <FiMapPin size={16} className="mt-0.5 text-primary-400 shrink-0" />
                <span>{config?.address || "123 Tech Street, Koramangala\nBengaluru, Karnataka 560034"}</span>
              </li>
              <li>
                <a href={`tel:${config?.phone || "+919876543210"}`} className="flex items-center gap-3 text-sm text-slate-400 hover:text-white transition-colors">
                  <FiPhone size={16} className="text-primary-400" />
                  {config?.phone || "+91 98765 43210"}
                </a>
              </li>
              <li>
                <a href={`mailto:${config?.email || "sales@mrlaptop.in"}`} className="flex items-center gap-3 text-sm text-slate-400 hover:text-white transition-colors">
                  <FiMail size={16} className="text-primary-400" />
                  {config?.email || "sales@mrlaptop.in"}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-800">
        <div className="container-pad py-5 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-500">
          <p>© {year} {config?.name || "Mr. Laptop"}. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Return Policy</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
