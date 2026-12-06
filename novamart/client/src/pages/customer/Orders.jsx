import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import { orderService } from '../../services/orderService';
import LoadingState from '../../components/LoadingState';
import { formatDate, formatPrice, getOrderStatusColor } from '../../utils/formatters';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService.getOrders()
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState type="spinner" />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Package size={28} className="text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">No orders yet</h3>
          <p className="text-muted mb-6">Your order history will appear here</p>
          <Link to="/shop" className="btn-primary inline-flex items-center gap-2">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link key={order._id} to={`/orders/${order._id}`} className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-elevated transition-shadow block">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Package size={18} className="text-brand-500" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">ORD-{order._id.slice(-6).toUpperCase()}</p>
                  <p className="text-xs text-muted mt-0.5">{formatDate(order.createdAt)} · {order.items?.length} item{order.items?.length !== 1 ? 's' : ''}</p>
                </div>
              </div>

              <div className="flex items-center gap-6 sm:flex-row flex-col sm:items-center items-start">
                <div className="text-left sm:text-right">
                  <p className="font-bold text-gray-900">{formatPrice(order.totalPrice)}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getOrderStatusColor(order.status)}`}>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
                <ChevronRight size={16} className="text-gray-400 hidden sm:block" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
