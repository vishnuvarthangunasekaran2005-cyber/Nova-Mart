import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Truck, Tag, Check, AlertCircle, Lock } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { orderService } from '../../services/orderService';
import { formatPrice } from '../../utils/formatters';
import toast from '../../utils/toast';

const steps = ['Shipping', 'Payment', 'Review'];

export default function Checkout() {
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [placing, setPlacing] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: 'United States',
  });

  const [payment, setPayment] = useState({ method: 'demo' });

  const subtotal = cart?.items?.reduce((sum, item) => {
    const price = item.product?.discount
      ? item.product.price * (1 - item.product.discount / 100)
      : item.product?.price || 0;
    return sum + price * item.quantity;
  }, 0) || 0;

  const shipping = subtotal >= 50 ? 0 : 9.99;
  const discount = couponApplied?.discount || 0;
  const total = Math.max(0, subtotal + shipping - discount);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      setCouponLoading(true);
      const { data } = await orderService.applyCoupon(couponCode, subtotal);
      setCouponApplied(data.coupon);
      toast.success(`Coupon applied: ${formatPrice(data.coupon.discount)} off!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon code');
      setCouponApplied(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    try {
      setPlacing(true);
      const { data } = await orderService.placeOrder({
        shippingAddress: address,
        paymentMethod: payment.method,
        couponCode: couponApplied ? couponCode : undefined,
      });
      await clearCart();
      toast.success('Order placed successfully!');
      navigate(`/orders/${data.order._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  if (!cart?.items?.length) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Checkout</h1>

      {/* Steps */}
      <div className="flex items-center gap-2 mb-10">
        {steps.map((s, i) => (
          <React.Fragment key={s}>
            <div className={`flex items-center gap-2 ${i <= step ? 'text-brand-500' : 'text-muted'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                i < step ? 'bg-brand-500 border-brand-500 text-white' :
                i === step ? 'border-brand-500 text-brand-500' :
                'border-gray-200 text-gray-300'
              }`}>
                {i < step ? <Check size={13} /> : i + 1}
              </div>
              <span className="text-sm font-medium hidden sm:block">{s}</span>
            </div>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-px mx-2 ${i < step ? 'bg-brand-500' : 'bg-gray-200'}`} />
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-2">
          {/* Step 0: Shipping */}
          {step === 0 && (
            <div className="card p-6">
              <h2 className="font-semibold text-gray-900 mb-5 flex items-center gap-2">
                <Truck size={18} className="text-brand-500" /> Shipping Address
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Full Name *</label>
                  <input className="input-field" value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Email *</label>
                  <input type="email" className="input-field" value={address.email} onChange={(e) => setAddress({ ...address, email: e.target.value })} required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Phone *</label>
                  <input className="input-field" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Country *</label>
                  <input className="input-field" value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} required />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Street Address *</label>
                  <input className="input-field" value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">City *</label>
                  <input className="input-field" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">State</label>
                  <input className="input-field" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">ZIP Code *</label>
                  <input className="input-field" value={address.zip} onChange={(e) => setAddress({ ...address, zip: e.target.value })} required />
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => {
                    if (!address.fullName || !address.email || !address.phone || !address.street || !address.city || !address.zip) {
                      toast.error('Please fill all required fields');
                      return;
                    }
                    setStep(1);
                  }}
                  className="btn-primary"
                >
                  Continue to Payment
                </button>
              </div>
            </div>
          )}

          {/* Step 1: Payment */}
          {step === 1 && (
            <div className="card p-6">
              <h2 className="font-semibold text-gray-900 mb-5 flex items-center gap-2">
                <CreditCard size={18} className="text-brand-500" /> Payment Method
              </h2>

              <div className="space-y-3 mb-6">
                {[
                  { id: 'demo', label: 'Demo Payment Mode', desc: 'Test checkout without real payment credentials', note: true },
                  { id: 'cod', label: 'Cash on Delivery', desc: 'Pay when your order arrives' },
                ].map((m) => (
                  <label key={m.id} className={`flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${payment.method === m.id ? 'border-brand-500 bg-brand-50' : 'border-border hover:border-gray-300'}`}>
                    <input
                      type="radio"
                      name="payment"
                      value={m.id}
                      checked={payment.method === m.id}
                      onChange={() => setPayment({ method: m.id })}
                      className="mt-0.5"
                    />
                    <div>
                      <p className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                        {m.label}
                        {m.note && <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-md">Test Mode</span>}
                      </p>
                      <p className="text-xs text-muted mt-0.5">{m.desc}</p>
                    </div>
                  </label>
                ))}
              </div>

              {payment.method === 'demo' && (
                <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl mb-6">
                  <AlertCircle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-700">
                    <strong>Demo Mode:</strong> This is a test checkout. No real payment is processed. Orders are simulated for development purposes only.
                  </p>
                </div>
              )}

              <div className="flex justify-between">
                <button onClick={() => setStep(0)} className="btn-secondary">Back</button>
                <button onClick={() => setStep(2)} className="btn-primary">Review Order</button>
              </div>
            </div>
          )}

          {/* Step 2: Review */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="card p-5">
                <h3 className="font-semibold text-gray-900 mb-3">Shipping to</h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <p className="font-medium text-gray-900">{address.fullName}</p>
                  <p>{address.street}</p>
                  <p>{address.city}{address.state ? `, ${address.state}` : ''} {address.zip}</p>
                  <p>{address.country}</p>
                  <p>{address.phone}</p>
                </div>
              </div>

              <div className="card p-5">
                <h3 className="font-semibold text-gray-900 mb-3">Order Items</h3>
                <div className="divide-y divide-border">
                  {cart.items.map((item) => {
                    const price = item.product?.discount
                      ? item.product.price * (1 - item.product.discount / 100)
                      : item.product?.price || 0;
                    return (
                      <div key={item._id} className="flex items-center gap-3 py-3">
                        <img
                          src={item.product?.images?.[0] || `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=60&h=60&fit=crop`}
                          alt={item.product?.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{item.product?.name}</p>
                          <p className="text-xs text-muted">Qty: {item.quantity}</p>
                        </div>
                        <span className="text-sm font-semibold">{formatPrice(price * item.quantity)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-between">
                <button onClick={() => setStep(1)} className="btn-secondary">Back</button>
                <button
                  onClick={handlePlaceOrder}
                  disabled={placing}
                  className="btn-primary flex items-center gap-2"
                >
                  {placing ? <span className="spinner w-4 h-4" /> : <Lock size={16} />}
                  Place Order
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Summary */}
        <div>
          <div className="card p-6 sticky top-24">
            <h2 className="font-semibold text-gray-900 mb-5">Order Summary</h2>

            {/* Coupon */}
            <div className="mb-5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Coupon code"
                    className="input-field pl-9 py-2 text-sm"
                  />
                </div>
                <button onClick={handleApplyCoupon} disabled={couponLoading} className="btn-secondary text-sm px-3 py-2">
                  {couponLoading ? <span className="spinner w-4 h-4" /> : 'Apply'}
                </button>
              </div>
              {couponApplied && (
                <p className="text-xs text-green-600 font-medium mt-2 flex items-center gap-1">
                  <Check size={12} /> {couponApplied.code} — {formatPrice(couponApplied.discount)} off
                </p>
              )}
            </div>

            <div className="space-y-3 mb-5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Subtotal</span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Shipping</span>
                <span className={shipping === 0 ? 'text-green-600 font-medium' : 'font-medium'}>
                  {shipping === 0 ? 'Free' : formatPrice(shipping)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Coupon Discount</span>
                  <span className="font-medium">-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="border-t border-border pt-3 flex justify-between">
                <span className="font-semibold text-gray-900">Total</span>
                <span className="text-xl font-bold text-gray-900">{formatPrice(total)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-muted justify-center">
              <Lock size={12} /> Secure 256-bit SSL encryption
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
