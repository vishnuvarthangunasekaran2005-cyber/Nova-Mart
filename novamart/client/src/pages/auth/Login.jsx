import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from '../../utils/toast';

const features = [
  'Exclusive member deals & early access',
  'Free shipping on orders over $50',
  'Hassle-free 30-day returns',
  'Real-time order tracking',
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.email) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email';
    if (!form.password) errs.password = 'Password is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    try {
      setLoading(true);
      const data = await login(form);
      toast.success(`Welcome back, ${data.user.name}!`);
      navigate(data.user.role === 'admin' ? '/admin' : from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">

      {/* ── Left Panel ───────────────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-[52%] relative overflow-hidden"
        style={{ background: 'linear-gradient(145deg, #0F172A 0%, #1E2D4A 55%, #0F172A 100%)' }}>

        {/* Subtle geometric decorations */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Large faint circle top-right */}
          <div className="absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full border border-white/5" />
          <div className="absolute -top-20 -right-20 w-[380px] h-[380px] rounded-full border border-white/5" />
          {/* Small circle bottom-left */}
          <div className="absolute -bottom-24 -left-24 w-[340px] h-[340px] rounded-full border border-white/5" />
          {/* Soft blue glow top-left */}
          <div className="absolute top-0 left-0 w-72 h-72 bg-blue-600/10 rounded-full blur-3xl" />
          {/* Soft blue glow bottom-right */}
          <div className="absolute bottom-0 right-0 w-72 h-72 bg-blue-600/8 rounded-full blur-3xl" />
          {/* Thin horizontal rule across the middle */}
          <div className="absolute top-1/2 left-16 right-16 h-px bg-white/5" />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between h-full px-14 py-16 w-full">

          {/* Top — Brand name only, no icon */}
          <div>
            <span
              className="text-white/90 tracking-[0.25em] text-xs font-medium uppercase"
              style={{ fontFamily: "'DM Sans', sans-serif", letterSpacing: '0.3em' }}
            >
              NovaMart
            </span>
          </div>

          {/* Centre — Hero text */}
          <div>
            {/* Thin accent line */}
            <div className="flex items-center gap-4 mb-8">
              <div className="w-10 h-px bg-brand-500" />
              <span className="text-brand-400 text-xs tracking-widest uppercase font-medium"
                style={{ fontFamily: "'DM Sans', sans-serif" }}>
                Premium Shopping
              </span>
            </div>

            {/* Main headline — Playfair Display */}
            <h1
              className="text-white leading-[1.1] mb-6"
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: 'clamp(2.6rem, 3.5vw, 3.6rem)',
                fontWeight: 700,
              }}
            >
              Welcome<br />
              <span style={{ fontStyle: 'italic', color: 'rgba(255,255,255,0.75)' }}>back.</span>
            </h1>

            {/* Sub-copy — DM Sans light */}
            <p
              className="text-white/55 leading-relaxed mb-10 max-w-sm"
              style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 300, fontSize: '1.05rem' }}
            >
              Sign in to your account and pick up right where you left off — your cart, wishlist, and orders are waiting.
            </p>

            {/* Feature list */}
            <ul className="space-y-3.5">
              {features.map((f) => (
                <li key={f} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full border border-brand-500/50 bg-brand-500/15 flex items-center justify-center flex-shrink-0">
                    <Check size={10} className="text-brand-400" strokeWidth={3} />
                  </div>
                  <span
                    className="text-white/60 text-sm"
                    style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 300 }}
                  >
                    {f}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Bottom — Stats row */}
          <div className="flex items-center gap-8">
            {[['10K+', 'Products'], ['50K+', 'Happy customers'], ['99%', 'Satisfaction']].map(([val, label]) => (
              <div key={label}>
                <p
                  className="text-white font-bold text-xl leading-none mb-1"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  {val}
                </p>
                <p
                  className="text-white/40 text-xs"
                  style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 300 }}
                >
                  {label}
                </p>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* ── Right Panel ──────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-6 bg-white">
        <div className="w-full max-w-[400px]">

          {/* Mobile brand */}
          <Link to="/" className="block mb-8 lg:hidden">
            <span className="text-navy font-bold text-xl tracking-tight"
              style={{ fontFamily: "'Playfair Display', serif" }}>
              NovaMart
            </span>
          </Link>

          <div className="mb-8">
            <h2
              className="text-gray-900 mb-1.5"
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: '2rem',
                fontWeight: 700,
                letterSpacing: '-0.01em',
              }}
            >
              Sign in
            </h2>
            <p className="text-muted text-sm" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              Don't have an account?{' '}
              <Link to="/register" className="text-brand-500 font-medium hover:text-brand-600 transition-colors">
                Create one
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className={`input-field pl-10 ${errors.email ? 'border-red-400 focus:border-red-400' : ''}`}
                />
              </div>
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>

            <div>
              <div className="flex justify-between mb-1.5">
                <label className="text-sm font-medium text-gray-700">Password</label>
                <Link to="/forgot-password" className="text-xs text-brand-500 hover:text-brand-600 transition-colors">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className={`input-field pl-10 pr-10 ${errors.password ? 'border-red-400' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-sm font-semibold"
            >
              {loading ? <span className="spinner w-5 h-5" /> : <>Sign In <ArrowRight size={16} /></>}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-7 p-4 bg-gray-50 rounded-xl border border-border">
            <p className="text-xs font-semibold text-muted uppercase tracking-widest mb-2.5">
              Demo credentials
            </p>
            <p className="text-xs text-gray-600 mb-1">
              Admin:{' '}
              <code className="bg-white px-1.5 py-0.5 rounded border text-xs">admin@novamart.com</code>
              {' '}·{' '}
              <code className="bg-white px-1.5 py-0.5 rounded border text-xs">admin123</code>
            </p>
            <p className="text-xs text-gray-600">
              Customer:{' '}
              <code className="bg-white px-1.5 py-0.5 rounded border text-xs">user@novamart.com</code>
              {' '}·{' '}
              <code className="bg-white px-1.5 py-0.5 rounded border text-xs">user123</code>
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
