import React, { useState, useEffect } from 'react';
import { Search, Eye } from 'lucide-react';
import { adminService } from '../../services/adminService';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import Select from '../../components/Select';
import { formatDate, formatPrice, getOrderStatusColor } from '../../utils/formatters';
import toast from '../../utils/toast';

const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

const statusOptions = [
  { value: '', label: 'All statuses' },
  ...ORDER_STATUSES.map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) })),
];

export default function AdminOrders() {
  const [orders, setOrders]           = useState([]);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updating, setUpdating]       = useState(null);

  const fetchOrders = () => {
    setLoading(true);
    adminService.getAllOrders({ search, status: statusFilter })
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, [search, statusFilter]);

  const handleStatusUpdate = async (orderId, status) => {
    try {
      setUpdating(orderId);
      await adminService.updateOrderStatus(orderId, status);
      toast.success('Status updated');
      fetchOrders();
      if (selectedOrder?._id === orderId) setSelectedOrder((o) => ({ ...o, status }));
    } catch { toast.error('Failed to update status'); }
    finally  { setUpdating(null); }
  };

  const columns = [
    {
      key: '_id', label: 'Order',
      render: (val, row) => (
        <div>
          <p className="font-semibold text-sm text-gray-900">
            ORD-{val.slice(-6).toUpperCase()}
          </p>
          <p className="text-xs text-muted mt-0.5">{formatDate(row.createdAt)}</p>
        </div>
      ),
    },
    { key: 'user', label: 'Customer',
      render: (val) => (
        <div>
          <p className="font-medium text-sm text-gray-900">{val?.name || '—'}</p>
          <p className="text-xs text-muted">{val?.email}</p>
        </div>
      ),
    },
    { key: 'totalPrice', label: 'Total', render: (val) => <span className="font-semibold text-gray-900">{formatPrice(val)}</span> },
    { key: 'items', label: 'Items', render: (val) => <span className="text-sm">{val?.length || 0}</span> },
    {
      key: 'status', label: 'Status',
      render: (val, row) => (
        <Select
          value={val}
          onChange={(s) => handleStatusUpdate(row._id, s)}
          options={ORDER_STATUSES.map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))}
          size="sm"
          className="w-36"
          disabled={updating === row._id}
        />
      ),
    },
    {
      key: 'actions', label: '',
      render: (_, row) => (
        <button
          onClick={() => setSelectedOrder(row)}
          className="p-1.5 text-gray-400 hover:text-brand-500 hover:bg-brand-50 rounded-lg transition-colors"
        >
          <Eye size={15} />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <p className="text-muted text-sm mt-0.5">{orders.length} orders total</p>
      </div>

      <div className="flex gap-3 flex-wrap items-center">
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer…"
            className="input-field pl-10 py-2 text-sm w-60"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={setStatusFilter}
          options={statusOptions}
          placeholder="All statuses"
          className="w-44"
        />
      </div>

      <DataTable columns={columns} data={orders} loading={loading} />

      {/* Order detail modal */}
      <Modal
        open={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={`Order ORD-${selectedOrder?._id.slice(-6).toUpperCase()}`}
        size="lg"
      >
        {selectedOrder && (
          <div className="space-y-5">
            <div className="grid sm:grid-cols-3 gap-4 text-sm">
              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-muted text-xs mb-1.5 uppercase tracking-widest font-semibold">Customer</p>
                <p className="font-semibold text-gray-900">{selectedOrder.user?.name}</p>
                <p className="text-muted text-xs mt-0.5">{selectedOrder.user?.email}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-muted text-xs mb-1.5 uppercase tracking-widest font-semibold">Total</p>
                <p className="font-bold text-2xl text-gray-900">{formatPrice(selectedOrder.totalPrice)}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-muted text-xs mb-1.5 uppercase tracking-widest font-semibold">Update Status</p>
                <Select
                  value={selectedOrder.status}
                  onChange={(s) => handleStatusUpdate(selectedOrder._id, s)}
                  options={ORDER_STATUSES.map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))}
                  size="sm"
                />
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Items Ordered</h3>
              <div className="divide-y divide-border border border-border rounded-xl overflow-hidden">
                {selectedOrder.items?.map((item) => (
                  <div key={item._id} className="flex items-center gap-3 p-4">
                    <img
                      src={item.product?.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=50&h=50&fit=crop'}
                      alt="" className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-gray-900 truncate">{item.product?.name || item.name}</p>
                      <p className="text-xs text-muted">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                    </div>
                    <span className="font-semibold text-gray-900">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Shipping Address</h3>
              <div className="p-4 bg-gray-50 rounded-xl text-sm text-gray-600 space-y-0.5">
                <p className="font-semibold text-gray-900">{selectedOrder.shippingAddress?.fullName}</p>
                <p>{selectedOrder.shippingAddress?.street}</p>
                <p>{selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} {selectedOrder.shippingAddress?.zip}</p>
                <p>{selectedOrder.shippingAddress?.country}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
