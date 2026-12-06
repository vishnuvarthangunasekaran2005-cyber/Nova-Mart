import React, { useState, useEffect, useRef } from 'react';
import { Plus, Search, Edit2, Trash2, Upload, X } from 'lucide-react';
import { productService } from '../../services/productService';
import { adminService } from '../../services/adminService';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import Select from '../../components/Select';
import { formatPrice } from '../../utils/formatters';
import toast from '../../utils/toast';

const emptyForm = {
  name: '', description: '', price: '', discount: 0,
  stock: 0, category: '', images: [], featured: false, newArrival: false,
};

export default function AdminProducts() {
  const [products, setProducts]   = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState(null);
  const [form, setForm]           = useState(emptyForm);
  const [editing, setEditing]     = useState(null);
  const [saving, setSaving]       = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await productService.getProducts({ limit: 100 });
      setProducts(data.products || []);
    } finally { setLoading(false); }
  };

  useEffect(() => {
    fetchProducts();
    productService.getCategories().then(({ data }) => setCategories(data.categories || []));
  }, []);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const categoryOptions = [
    { value: '', label: 'Select category' },
    ...categories.map((c) => ({ value: c._id, label: c.name })),
  ];

  const openCreate = () => { setEditing(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit   = (p) => {
    setEditing(p);
    setForm({
      name: p.name, description: p.description || '', price: p.price,
      discount: p.discount || 0, stock: p.stock,
      category: p.category?._id || p.category || '',
      images: p.images || [], featured: p.featured || false, newArrival: p.newArrival || false,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    try {
      setUploading(true);
      const { data } = await adminService.uploadProductImage(fd);
      setForm((f) => ({ ...f, images: [...f.images, data.url] }));
      toast.success('Image uploaded');
    } catch { toast.error('Image upload failed'); }
    finally { setUploading(false); }
  };

  const removeImage = (idx) =>
    setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.stock || !form.category) {
      toast.error('Please fill all required fields'); return;
    }
    try {
      setSaving(true);
      const payload = {
        ...form,
        price: parseFloat(form.price),
        stock: parseInt(form.stock),
        discount: parseInt(form.discount) || 0,
      };
      if (editing) await adminService.updateProduct(editing._id, payload);
      else         await adminService.createProduct(payload);
      toast.success(editing ? 'Product updated' : 'Product created');
      setModalOpen(false);
      fetchProducts();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save product'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    try {
      await adminService.deleteProduct(deleteModal._id);
      toast.success('Product deleted');
      setDeleteModal(null);
      fetchProducts();
    } catch { toast.error('Failed to delete product'); }
  };

  const columns = [
    {
      key: 'name', label: 'Product',
      render: (val, row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=50&h=50&fit=crop'}
            alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
          />
          <div>
            <p className="font-medium text-gray-900 max-w-[200px] truncate">{val}</p>
            <p className="text-xs text-muted">{row.category?.name}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'price', label: 'Price',
      render: (val, row) => (
        <div>
          <span className="font-semibold text-gray-900">
            {formatPrice(row.discount ? val * (1 - row.discount / 100) : val)}
          </span>
          {row.discount > 0 && (
            <span className="text-xs text-muted line-through ml-1.5">{formatPrice(val)}</span>
          )}
        </div>
      ),
    },
    {
      key: 'stock', label: 'Stock',
      render: (val) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
          val === 0 ? 'bg-red-100 text-red-700' :
          val < 10  ? 'bg-amber-100 text-amber-700' :
                      'bg-green-100 text-green-700'
        }`}>
          {val === 0 ? 'Out of stock' : val}
        </span>
      ),
    },
    {
      key: 'featured', label: 'Featured',
      render: (val) => val
        ? <span className="text-xs font-semibold text-brand-500 bg-brand-50 px-2 py-0.5 rounded-full">Yes</span>
        : <span className="text-xs text-muted">—</span>,
    },
    {
      key: 'actions', label: '',
      render: (_, row) => (
        <div className="flex gap-1.5">
          <button onClick={() => openEdit(row)}
            className="p-1.5 text-gray-400 hover:text-brand-500 hover:bg-brand-50 rounded-lg transition-colors">
            <Edit2 size={15} />
          </button>
          <button onClick={() => setDeleteModal(row)}
            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-muted text-sm mt-0.5">{products.length} total products</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products…"
          className="input-field pl-10 py-2 text-sm"
        />
      </div>

      <DataTable columns={columns} data={filtered} loading={loading} />

      {/* ── Create / Edit Modal ── */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Product' : 'Add Product'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Product Name *</label>
              <input
                className="input-field"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Premium Wireless Headphones"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Description</label>
              <textarea
                className="input-field resize-none"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Product description…"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Price ($) *</label>
              <input
                type="number" min="0" step="0.01"
                className="input-field"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="0.00"
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Discount (%)</label>
              <input
                type="number" min="0" max="100"
                className="input-field"
                value={form.discount}
                onChange={(e) => setForm({ ...form, discount: e.target.value })}
                placeholder="0"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Stock *</label>
              <input
                type="number" min="0"
                className="input-field"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                placeholder="0"
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Category *</label>
              <Select
                value={form.category}
                onChange={(v) => setForm({ ...form, category: v })}
                options={categoryOptions}
                placeholder="Select a category"
              />
            </div>
          </div>

          {/* Images */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">Product Images</label>
            <div className="flex flex-wrap gap-3">
              {form.images.map((img, i) => (
                <div key={i} className="relative group">
                  <img src={img} alt="" className="w-16 h-16 object-cover rounded-xl border border-border" />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={10} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="w-16 h-16 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center hover:border-brand-500 hover:bg-brand-50 transition-colors text-gray-400 hover:text-brand-500"
              >
                {uploading ? <span className="spinner w-5 h-5" /> : <Upload size={18} />}
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </div>
          </div>

          {/* Flags */}
          <div className="flex gap-6">
            {[
              { key: 'featured',   label: 'Featured Product' },
              { key: 'newArrival', label: 'New Arrival' },
            ].map(({ key, label }) => (
              <label key={key} className="flex items-center gap-2.5 cursor-pointer select-none">
                <div
                  onClick={() => setForm((f) => ({ ...f, [key]: !f[key] }))}
                  className={`w-9 h-5 rounded-full transition-colors relative ${form[key] ? 'bg-brand-500' : 'bg-gray-200'}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form[key] ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </div>
                <span className="text-sm text-gray-700">{label}</span>
              </label>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-border">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
              {saving && <span className="spinner w-4 h-4" />}
              {editing ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Delete Confirm ── */}
      <Modal open={!!deleteModal} onClose={() => setDeleteModal(null)} title="Delete Product" size="sm">
        <p className="text-gray-600 mb-5">
          Are you sure you want to delete <strong className="text-gray-900">{deleteModal?.name}</strong>?
          This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteModal(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white font-medium px-5 py-2.5 rounded-lg transition-colors">
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
