import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from '../../utils/toast';

const perks = [
  'Access to 10,000+ premium products',
  'Exclusive member-only pricing',
  'Free shipping on orders over $50',
  'Priority customer support',
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    try {
      setLoading(true);
      await register({ name: form.name, email: form.email, password: form.password });
      toast.success('Account created! Welcome to NovaMart.');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const setField = (field, val) => {
    setForm({ ...form, [field]: val });
    if (errors[field]) setErrors({ ...errors, [field]: null });
  };

  return (
    <div className="min-h-screen flex">

      {/* ── Left Panel ───────────────────────────────────────────── */}
      <div
        className="hidden lg:flex lg:w-[52%] relative overflow-hidden"
        style={{ background: 'linear-gradient(145deg, #0F172A 0%, #1E2D4A 55%, #0F172A 100%)' }}
      >
        {/* Decorations */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full border border-white/5" />
          <div className="absolute -top-20 -right-20 w-[380px] h-[380px] rounded-full border border-white/5" />
          <div className="absolute -bottom-24 -left-24 w-[340px] h-[340px] rounded-full border border-white/5" />
          <div className="absolute top-0 left-0 w-72 h-72 bg-blue-600/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-72 h-72 bg-blue-600/8 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-16 right-16 h-px bg-white/5" />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between h-full px-14 py-16 w-full">

          {/* Top — Brand */}
          <div>
            <span
              className="text-white/90 tracking-[0.25em] text-xs font-medium uppercase"
              style={{ fontFamily: "'DM Sans', sans-serif", letterSpacing: '0.3em' }}
            >
              NovaMart
            </span>
          </div>

          {/* Centre */}
          <div>
            <div className="flex items-center gap-4 mb-8">
              <div className="w-10 h-px bg-brand-500" />
              <span
                className="text-brand-400 text-xs tracking-widest uppercase font-medium"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              >
                Create Account
              </span>
            </div>

            <h1
              className="text-white leading-[1.1] mb-6"
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: 'clamp(2.6rem, 3.5vw, 3.6rem)',
                fontWeight: 700,
              }}
            >
              Start your<br />
              <span style={{ fontStyle: 'italic', color: 'rgba(255,255,255,0.75)' }}>journey.</span>
            </h1>

            <p
              className="text-white/55 leading-relaxed mb-10 max-w-sm"
              style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 300, fontSize: '1.05rem' }}
            >
              Join thousands of shoppers who trust NovaMart for quality products, great prices, and a seamless experience.
            </p>

            <ul className="space-y-3.5">
              {perks.map((f) => (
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

          {/* Bottom */}
          <div className="flex items-center gap-8">
            {[['Free', 'Sign up'], ['30-day', 'Returns'], ['24/7', 'Support']].map(([val, label]) => (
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
      <div className="flex-1 flex items-center justify-center p-6 bg-white overflow-y-auto">
        <div className="w-full max-w-[400px] py-8">

          {/* Mobile brand */}
          <Link to="/" className="block mb-8 lg:hidden">
            <span className="text-navy font-bold text-xl tracking-tight"
              style={{ fontFamily: "'Playfair Display', serif" }}>
              NovaMart
            </span>
          </Link>

          <div className="mb-7">
            <h2
              className="text-gray-900 mb-1.5"
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: '2rem',
                fontWeight: 700,
                letterSpacing: '-0.01em',
              }}
            >
              Create account
            </h2>
            <p className="text-muted text-sm" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              Already have an account?{' '}
              <Link to="/login" className="text-brand-500 font-medium hover:text-brand-600 transition-colors">
                Sign in
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  placeholder="John Doe"
                  className={`input-field pl-10 ${errors.name ? 'border-red-400' : ''}`}
                />
              </div>
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                  placeholder="you@example.com"
                  className={`input-field pl-10 ${errors.email ? 'border-red-400' : ''}`}
                />
              </div>
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setField('password', e.target.value)}
                  placeholder="Minimum 6 characters"
                  className={`input-field pl-10 pr-10 ${errors.password ? 'border-red-400' : ''}`}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Confirm Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={(e) => setField('confirmPassword', e.target.value)}
                  placeholder="Repeat your password"
                  className={`input-field pl-10 ${errors.confirmPassword ? 'border-red-400' : ''}`}
                />
              </div>
              {errors.confirmPassword && <p className="text-xs text-red-500 mt-1">{errors.confirmPassword}</p>}
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-sm font-semibold">
              {loading ? <span className="spinner w-5 h-5" /> : <>Create Account <ArrowRight size={16} /></>}
            </button>

            <p className="text-xs text-muted text-center" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              By creating an account you agree to our{' '}
              <a href="#" className="text-brand-500 hover:text-brand-600">Terms of Service</a>
              {' '}and{' '}
              <a href="#" className="text-brand-500 hover:text-brand-600">Privacy Policy</a>.
            </p>
          </form>
        </div>
      </div>

    </div>
  );
}
