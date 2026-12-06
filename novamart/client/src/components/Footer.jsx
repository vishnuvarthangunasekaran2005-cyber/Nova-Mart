import React from 'react';
import { Link } from 'react-router-dom';
import { Store, Mail, Phone, MapPin, Twitter, Instagram, Facebook, Linkedin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-navy text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
                <Store size={16} className="text-white" />
              </div>
              <span className="text-xl font-bold">NovaMart</span>
            </div>
            <p className="text-white/60 text-sm leading-relaxed mb-5">
              Premium shopping experience with curated products, fast delivery, and world-class customer service.
            </p>
            <div className="flex gap-3">
              {[Twitter, Instagram, Facebook, Linkedin].map((Icon, i) => (
                <a key={i} href="#" className="w-8 h-8 bg-white/10 hover:bg-brand-500 rounded-lg flex items-center justify-center transition-colors">
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-white/40 mb-4">Shop</h4>
            <ul className="space-y-2.5">
              {['All Products', 'New Arrivals', 'Best Sellers', 'Sale', 'Gift Cards'].map((item) => (
                <li key={item}>
                  <Link to="/shop" className="text-sm text-white/70 hover:text-white transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-white/40 mb-4">Account</h4>
            <ul className="space-y-2.5">
              {[
                { label: 'My Account', path: '/account' },
                { label: 'Orders', path: '/orders' },
                { label: 'Wishlist', path: '/wishlist' },
                { label: 'Cart', path: '/cart' },
              ].map(({ label, path }) => (
                <li key={label}>
                  <Link to={path} className="text-sm text-white/70 hover:text-white transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-white/40 mb-4">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-white/70">
                <MapPin size={15} className="mt-0.5 flex-shrink-0 text-brand-400" />
                123 Commerce St, New York, NY 10001
              </li>
              <li className="flex items-center gap-3 text-sm text-white/70">
                <Phone size={15} className="flex-shrink-0 text-brand-400" />
                +1 (555) 123-4567
              </li>
              <li className="flex items-center gap-3 text-sm text-white/70">
                <Mail size={15} className="flex-shrink-0 text-brand-400" />
                support@novamart.com
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-white/40">
            &copy; {new Date().getFullYear()} NovaMart. All rights reserved.
          </p>
          <div className="flex gap-6">
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((item) => (
              <a key={item} href="#" className="text-sm text-white/40 hover:text-white/70 transition-colors">{item}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
