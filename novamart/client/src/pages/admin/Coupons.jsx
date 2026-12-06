import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import Select from '../../components/Select';
import { formatDate, formatPrice } from '../../utils/formatters';
import toast from '../../utils/toast';

const discountTypeOptions = [
  { value: 'percentage', label: 'Percentage (%)' },
  { value: 'fixed',      label: 'Fixed Amount ($)' },
];

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState(null);
  const [form, setForm] = useState({ code: '', discountType: 'percentage', discountValue: '', minOrderAmount: 0, maxDiscount: '', expiresAt: '', usageLimit: '', isActive: true });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchCoupons = () => {
    setLoading(true);
    adminService.getAllCoupons()
      .then(({ data }) => setCoupons(data.coupons || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCoupons(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ code: '', discountType: 'percentage', discountValue: '', minOrderAmount: 0, maxDiscount: '', expiresAt: '', usageLimit: '', isActive: true });
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      code: c.code, discountType: c.discountType, discountValue: c.discountValue,
      minOrderAmount: c.minOrderAmount || 0, maxDiscount: c.maxDiscount || '',
      expiresAt: c.expiresAt ? c.expiresAt.split('T')[0] : '', usageLimit: c.usageLimit || '', isActive: c.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = { ...form, discountValue: parseFloat(form.discountValue), minOrderAmount: parseFloat(form.minOrderAmount) || 0, usageLimit: form.usageLimit ? parseInt(form.usageLimit) : undefined, maxDiscount: form.maxDiscount ? parseFloat(form.maxDiscount) : undefined };
      if (editing) await adminService.updateCoupon(editing._id, payload);
      else await adminService.createCoupon(payload);
      toast.success(editing ? 'Coupon updated' : 'Coupon created');
      setModalOpen(false);
      fetchCoupons();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save coupon');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    try {
      await adminService.deleteCoupon(deleteModal._id);
      toast.success('Coupon deleted');
      setDeleteModal(null);
      fetchCoupons();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const columns = [
    { key: 'code', label: 'Code', render: (val) => <code className="font-mono bg-gray-100 px-2 py-0.5 rounded text-sm font-semibold">{val}</code> },
    { key: 'discountType', label: 'Type', render: (val, row) => (
      <span>{row.discountType === 'percentage' ? `${row.discountValue}%` : formatPrice(row.discountValue)} off</span>
    )},
    { key: 'minOrderAmount', label: 'Min Order', render: (val) => val > 0 ? formatPrice(val) : '—' },
    { key: 'usageCount', label: 'Used', render: (val, row) => <span>{val || 0}{row.usageLimit ? `/${row.usageLimit}` : ''}</span> },
    { key: 'expiresAt', label: 'Expires', render: (val) => val ? formatDate(val) : 'Never' },
    { key: 'isActive', label: 'Status', render: (val) => (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${val ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
        {val ? 'Active' : 'Inactive'}
      </span>
    )},
    { key: 'actions', label: 'Actions', render: (_, row) => (
      <div className="flex gap-2">
        <button onClick={() => openEdit(row)} className="p-1.5 text-gray-500 hover:text-brand-500 hover:bg-brand-50 rounded-lg"><Edit2 size={15} /></button>
        <button onClick={() => setDeleteModal(row)} className="p-1.5 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={15} /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Coupons</h1>
          <p className="text-muted text-sm">{coupons.length} coupons</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><Plus size={16} /> Add Coupon</button>
      </div>

      <DataTable columns={columns} data={coupons} loading={loading} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Coupon' : 'Create Coupon'} size="md">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Coupon Code *</label>
              <input className="input-field uppercase" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="SAVE20" required />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Discount Type *</label>
              <Select
                value={form.discountType}
                onChange={(v) => setForm({ ...form, discountType: v })}
                options={discountTypeOptions}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Discount Value *</label>
              <input type="number" min="0" step="0.01" className="input-field" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} required />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Min Order Amount</label>
              <input type="number" min="0" className="input-field" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} />
            </div>
            {form.discountType === 'percentage' && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Max Discount ($)</label>
                <input type="number" min="0" className="input-field" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} />
              </div>
            )}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Usage Limit</label>
              <input type="number" min="1" className="input-field" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} placeholder="Unlimited" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Expiry Date</label>
              <input type="date" className="input-field" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
            </div>
            <div className="flex items-center gap-2 mt-5">
              <input type="checkbox" id="isActive" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 accent-brand-500" />
              <label htmlFor="isActive" className="text-sm text-gray-700">Active</label>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <span className="spinner w-4 h-4" /> : (editing ? 'Update' : 'Create')}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteModal} onClose={() => setDeleteModal(null)} title="Delete Coupon" size="sm">
        <p className="text-gray-600 mb-5">Delete coupon <strong>{deleteModal?.code}</strong>?</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteModal(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white font-medium px-5 py-2.5 rounded-lg">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
