import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Package, ChevronRight, Check, Truck, MapPin, CreditCard } from 'lucide-react';
import { orderService } from '../../services/orderService';
import LoadingState from '../../components/LoadingState';
import { formatDate, formatPrice, getOrderStatusColor } from '../../utils/formatters';

const statusSteps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService.getOrder(id)
      .then(({ data }) => setOrder(data.order))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingState type="spinner" />;
  if (!order) return <div className="text-center py-20 text-muted">Order not found</div>;

  const currentStep = statusSteps.indexOf(order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted mb-6">
        <Link to="/orders" className="hover:text-gray-700">Orders</Link>
        <ChevronRight size={14} />
        <span className="text-gray-900">ORD-{order._id.slice(-6).toUpperCase()}</span>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order Details</h1>
          <p className="text-muted text-sm mt-1">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <span className={`self-start px-3 py-1.5 rounded-full text-sm font-semibold ${getOrderStatusColor(order.status)}`}>
          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
        </span>
      </div>

      {/* Tracking */}
      {order.status !== 'cancelled' && (
        <div className="card p-6 mb-6">
          <h2 className="font-semibold text-gray-900 mb-5">Order Tracking</h2>
          <div className="flex items-center">
            {statusSteps.map((s, i) => (
              <React.Fragment key={s}>
                <div className="flex flex-col items-center gap-1.5">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                    i <= currentStep ? 'bg-brand-500 text-white' :
                    i === currentStep + 1 ? 'bg-gray-200 text-gray-400 ring-2 ring-brand-200' :
                    'bg-gray-100 text-gray-300'
                  }`}>
                    {i < currentStep ? <Check size={14} /> : (
                      i === 0 ? <Package size={13} /> :
                      i === 3 ? <Truck size={13} /> :
                      <div className="w-2 h-2 rounded-full bg-current" />
                    )}
                  </div>
                  <span className={`text-xs font-medium capitalize hidden sm:block ${i <= currentStep ? 'text-brand-600' : 'text-gray-400'}`}>
                    {s}
                  </span>
                </div>
                {i < statusSteps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-1 transition-colors ${i < currentStep ? 'bg-brand-500' : 'bg-gray-200'}`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2">
          <div className="card p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Items Ordered</h2>
            <div className="divide-y divide-border">
              {order.items?.map((item) => (
                <div key={item._id} className="flex items-center gap-4 py-4">
                  <img
                    src={item.product?.images?.[0] || `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=80&h=80&fit=crop`}
                    alt={item.product?.name || item.name}
                    className="w-14 h-14 rounded-xl object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{item.product?.name || item.name}</p>
                    <p className="text-xs text-muted">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                  </div>
                  <span className="font-semibold text-gray-900">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-5">
          <div className="card p-5">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <MapPin size={15} className="text-brand-500" /> Shipping Address
            </h3>
            <div className="text-sm text-gray-600 space-y-1">
              <p className="font-medium text-gray-900">{order.shippingAddress?.fullName}</p>
              <p>{order.shippingAddress?.street}</p>
              <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.zip}</p>
              <p>{order.shippingAddress?.country}</p>
            </div>
          </div>

          <div className="card p-5">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <CreditCard size={15} className="text-brand-500" /> Payment
            </h3>
            <p className="text-sm text-gray-600 capitalize">{order.paymentMethod === 'demo' ? 'Demo Mode (Test)' : order.paymentMethod}</p>
            <p className={`text-sm font-medium mt-1 ${order.isPaid ? 'text-green-600' : 'text-amber-600'}`}>
              {order.isPaid ? 'Paid' : 'Payment Pending'}
            </p>
          </div>

          <div className="card p-5">
            <h3 className="font-semibold text-gray-900 mb-3">Price Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Subtotal</span>
                <span>{formatPrice(order.itemsPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Shipping</span>
                <span>{order.shippingPrice === 0 ? 'Free' : formatPrice(order.shippingPrice)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-{formatPrice(order.discountAmount)}</span>
                </div>
              )}
              <div className="border-t border-border pt-2 flex justify-between font-semibold text-base">
                <span>Total</span>
                <span>{formatPrice(order.totalPrice)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
