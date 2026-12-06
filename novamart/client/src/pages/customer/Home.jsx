import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Truck, Shield, RotateCcw, Star, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { productService } from '../../services/productService';
import ProductGrid from '../../components/ProductGrid';
import toast from '../../utils/toast';

const heroSlides = [
  {
    id: 1,
    title: 'Premium Products,\nExceptional Quality',
    subtitle: 'Discover our curated collection of products designed for the modern lifestyle.',
    cta: 'Shop Collection',
    badge: 'New Season',
    image: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=800&h=600&fit=crop',
  },
  {
    id: 2,
    title: 'Style Meets\nFunctionality',
    subtitle: 'Explore trending items that combine elegant design with everyday practicality.',
    cta: 'Explore Now',
    badge: 'Best Sellers',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=600&fit=crop',
  },
];

const features = [
  { icon: Truck, title: 'Free Shipping', desc: 'On all orders over $50' },
  { icon: Shield, title: 'Secure Payment', desc: '100% protected transactions' },
  { icon: RotateCcw, title: 'Easy Returns', desc: '30-day return policy' },
  { icon: Star, title: 'Premium Quality', desc: 'Handpicked products only' },
];

const testimonials = [
  { name: 'Sarah Johnson', role: 'Verified Buyer', rating: 5, text: 'Outstanding quality and lightning-fast delivery. NovaMart is now my go-to store for everything.' },
  { name: 'Michael Chen', role: 'Verified Buyer', rating: 5, text: 'The product selection is phenomenal. Every item I\'ve ordered has exceeded my expectations.' },
  { name: 'Emily Rodriguez', role: 'Verified Buyer', rating: 5, text: 'Customer service is incredible. Had an issue and they resolved it within hours. Highly recommended!' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slideIndex, setSlideIndex] = useState(0);
  const [email, setEmail] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featRes, catRes] = await Promise.all([
          productService.getFeatured(),
          productService.getCategories(),
        ]);
        setFeatured(featRes.data.products || []);
        setCategories(catRes.data.categories || []);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setSlideIndex((i) => (i + 1) % heroSlides.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const slide = heroSlides[slideIndex];

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (email) {
      toast.success('Thank you for subscribing!');
      setEmail('');
    }
  };

  const categoryImages = {
    'Electronics': 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&h=300&fit=crop',
    'Clothing': 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=300&fit=crop',
    'Accessories': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop',
    'Home & Garden': 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=300&fit=crop',
    'Sports': 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=400&h=300&fit=crop',
    'Books': 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&h=300&fit=crop',
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy min-h-[580px] flex items-center">
        <div className="absolute inset-0">
          <img
            src={slide.image}
            alt=""
            className="w-full h-full object-cover opacity-20 transition-opacity duration-1000"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-navy/50" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            key={slideIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center px-3 py-1 bg-brand-500/20 border border-brand-500/30 text-brand-400 text-xs font-semibold rounded-full mb-5 uppercase tracking-wider">
              {slide.badge}
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-5 whitespace-pre-line">
              {slide.title}
            </h1>
            <p className="text-white/70 text-lg mb-8 max-w-md leading-relaxed">
              {slide.subtitle}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/shop" className="btn-primary flex items-center gap-2 text-base px-7 py-3">
                <ShoppingBag size={18} /> {slide.cta}
              </Link>
              <Link to="/shop" className="flex items-center gap-2 text-white/80 hover:text-white font-medium transition-colors py-3">
                View all products <ArrowRight size={16} />
              </Link>
            </div>
          </motion.div>

          <div className="hidden lg:flex justify-end">
            <motion.img
              key={slideIndex}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              src={slide.image}
              alt="Hero product"
              className="w-96 h-96 object-cover rounded-2xl shadow-modal"
            />
          </div>
        </div>

        {/* Slide indicators */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
          {heroSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlideIndex(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === slideIndex ? 'w-6 bg-brand-500' : 'w-1.5 bg-white/40'}`}
            />
          ))}
        </div>
      </section>

      {/* Features Bar */}
      <section className="bg-white border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center gap-3">
                <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon size={18} className="text-brand-500" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{title}</p>
                  <p className="text-xs text-muted">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="section-title">Shop by Category</h2>
            <p className="section-subtitle">Explore our carefully curated product categories</p>
          </div>
          <Link to="/shop" className="hidden sm:flex items-center gap-1 text-brand-500 font-medium hover:text-brand-600 transition-colors text-sm">
            All Categories <ChevronRight size={16} />
          </Link>
        </div>

        {categories.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat._id}
                to={`/shop?category=${cat._id}`}
                className="group relative overflow-hidden rounded-2xl aspect-square cursor-pointer"
              >
                <img
                  src={cat.image || categoryImages[cat.name] || `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop`}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="text-white font-semibold text-sm">{cat.name}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {Object.entries(categoryImages).map(([name, img]) => (
              <Link
                key={name}
                to={`/shop?q=${name}`}
                className="group relative overflow-hidden rounded-2xl aspect-square cursor-pointer"
              >
                <img src={img} alt={name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="text-white font-semibold text-sm">{name}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="section-title">Featured Products</h2>
              <p className="section-subtitle">Hand-picked products for you</p>
            </div>
            <Link to="/shop" className="hidden sm:flex items-center gap-1 text-brand-500 font-medium hover:text-brand-600 transition-colors text-sm">
              View all <ChevronRight size={16} />
            </Link>
          </div>
          <ProductGrid products={featured} loading={loading} />
        </div>
      </section>

      {/* Promo Banner */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="rounded-3xl bg-navy overflow-hidden relative">
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&h=400&fit=crop"
              alt=""
              className="w-full h-full object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/95 to-navy/70" />
          </div>
          <div className="relative px-10 py-16 md:py-20 flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <span className="inline-flex px-3 py-1 bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-bold rounded-full mb-4 uppercase tracking-wider">
                Limited Time
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
                Up to 40% Off<br />Summer Sale
              </h2>
              <p className="text-white/60 text-lg">Use code <span className="text-brand-400 font-bold">SUMMER40</span> at checkout</p>
            </div>
            <Link to="/shop" className="flex-shrink-0 btn-primary text-lg px-8 py-3.5 flex items-center gap-2">
              Shop Sale <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="section-title">What Our Customers Say</h2>
            <p className="section-subtitle">Join thousands of happy shoppers</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="card p-7 hover:shadow-elevated transition-shadow">
                <div className="flex mb-4">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={16} className="text-amber-400" fill="currentColor" />
                  ))}
                </div>
                <p className="text-gray-700 text-sm leading-relaxed mb-5">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-brand-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-semibold">{t.name.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{t.name}</p>
                    <p className="text-xs text-muted">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 bg-white border-t border-border">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Stay in the Loop</h2>
          <p className="text-muted text-lg mb-8">Get exclusive deals, new arrivals, and style inspiration delivered to your inbox.</p>
          <form onSubmit={handleNewsletter} className="flex gap-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="input-field flex-1"
              required
            />
            <button type="submit" className="btn-primary flex-shrink-0">
              Subscribe
            </button>
          </form>
          <p className="text-xs text-muted mt-3">No spam, unsubscribe at any time.</p>
        </div>
      </section>
    </div>
  );
}
