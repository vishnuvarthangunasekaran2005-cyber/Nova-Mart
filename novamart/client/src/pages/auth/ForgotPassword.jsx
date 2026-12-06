import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Store, ArrowLeft, Check } from 'lucide-react';
import { authService } from '../../services/authService';
import toast from '../../utils/toast';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await authService.forgotPassword(email);
      setSent(true);
      toast.success('Reset instructions sent!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-surface">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center gap-2 mb-10 justify-center">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
            <Store size={16} className="text-white" />
          </div>
          <span className="text-xl font-bold text-navy">NovaMart</span>
        </Link>

        <div className="card p-8">
          {sent ? (
            <div className="text-center">
              <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <Check size={24} className="text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Check your email</h2>
              <p className="text-muted mb-6">
                We've sent password reset instructions to <strong className="text-gray-900">{email}</strong>
              </p>
              <Link to="/login" className="btn-primary w-full block text-center py-3">Back to Sign In</Link>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Forgot password?</h2>
              <p className="text-muted text-sm mb-7">Enter your email and we'll send you reset instructions.</p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Email Address</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="input-field pl-10"
                      required
                    />
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                  {loading ? <span className="spinner w-5 h-5" /> : 'Send Reset Instructions'}
                </button>
              </form>

              <Link to="/login" className="flex items-center justify-center gap-2 mt-5 text-sm text-muted hover:text-gray-700 transition-colors">
                <ArrowLeft size={14} /> Back to Sign In
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
