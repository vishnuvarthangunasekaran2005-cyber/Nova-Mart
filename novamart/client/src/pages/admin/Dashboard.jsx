import React, { useState, useEffect } from 'react';
import { DollarSign, ShoppingCart, Users, Package, TrendingUp, AlertTriangle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { adminService } from '../../services/adminService';
import StatCard from '../../components/StatCard';
import { formatPrice, formatDate, getOrderStatusColor } from '../../utils/formatters';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getStats()
      .then(({ data }) => setStats(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-3" />
              <div className="h-7 bg-gray-200 rounded w-1/3 mb-3" />
              <div className="h-3 bg-gray-200 rounded w-2/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-muted text-sm mt-1">Welcome back! Here's your store overview.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard title="Total Revenue" value={formatPrice(stats?.revenue || 0)} icon={DollarSign} change={stats?.revenueChange} color="brand" />
        <StatCard title="Total Orders" value={stats?.orders || 0} icon={ShoppingCart} change={stats?.ordersChange} color="green" />
        <StatCard title="Customers" value={stats?.customers || 0} icon={Users} change={stats?.customersChange} color="purple" />
        <StatCard title="Products" value={stats?.products || 0} icon={Package} change={stats?.productsChange} color="amber" />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-semibold text-gray-900">Revenue Overview</h2>
              <p className="text-xs text-muted mt-0.5">Last 7 months</p>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-green-600 font-medium">
              <TrendingUp size={15} />
              <span>{stats?.revenueChange || 0}% this month</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={stats?.revenueChart || []}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip formatter={(v) => [`$${v}`, 'Revenue']} contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '13px' }} />
              <Area type="monotone" dataKey="revenue" stroke="#2563EB" strokeWidth={2} fill="url(#revenueGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Order Status */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-5">Orders by Status</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stats?.ordersByStatus || []} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="status" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} width={70} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '13px' }} />
              <Bar dataKey="count" fill="#2563EB" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="card lg:col-span-2">
          <div className="px-6 py-4 border-b border-border">
            <h2 className="font-semibold text-gray-900">Recent Orders</h2>
          </div>
          <div className="divide-y divide-border">
            {(stats?.recentOrders || []).slice(0, 5).map((order) => (
              <div key={order._id} className="px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-900">#{order._id.slice(-8).toUpperCase()}</p>
                  <p className="text-xs text-muted mt-0.5">{order.user?.name} · {formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-sm">{formatPrice(order.totalPrice)}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getOrderStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
            {(!stats?.recentOrders?.length) && (
              <div className="px-6 py-8 text-center text-muted text-sm">No recent orders</div>
            )}
          </div>
        </div>

        {/* Low Stock */}
        <div className="card">
          <div className="px-6 py-4 border-b border-border flex items-center gap-2">
            <AlertTriangle size={16} className="text-amber-500" />
            <h2 className="font-semibold text-gray-900">Low Stock Alert</h2>
          </div>
          <div className="divide-y divide-border">
            {(stats?.lowStock || []).slice(0, 5).map((p) => (
              <div key={p._id} className="px-6 py-4 flex items-center justify-between gap-3">
                <p className="text-sm text-gray-900 font-medium line-clamp-1 flex-1">{p.name}</p>
                <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${p.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                  {p.stock} left
                </span>
              </div>
            ))}
            {(!stats?.lowStock?.length) && (
              <div className="px-6 py-8 text-center text-muted text-sm">All products well stocked</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
