import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { productService } from '../../services/productService';
import { adminService } from '../../services/adminService';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import toast from '../../utils/toast';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', image: '' });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchCategories = () => {
    setLoading(true);
    productService.getCategories()
      .then(({ data }) => setCategories(data.categories || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCategories(); }, []);

  const openCreate = () => { setEditing(null); setForm({ name: '', description: '', image: '' }); setModalOpen(true); };
  const openEdit = (c) => { setEditing(c); setForm({ name: c.name, description: c.description || '', image: c.image || '' }); setModalOpen(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name) { toast.error('Name is required'); return; }
    try {
      setSaving(true);
      if (editing) await adminService.updateCategory(editing._id, form);
      else await adminService.createCategory(form);
      toast.success(editing ? 'Category updated' : 'Category created');
      setModalOpen(false);
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    try {
      await adminService.deleteCategory(deleteModal._id);
      toast.success('Category deleted');
      setDeleteModal(null);
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const columns = [
    { key: 'name', label: 'Name', render: (val, row) => (
      <div className="flex items-center gap-3">
        {row.image && <img src={row.image} alt="" className="w-10 h-10 rounded-lg object-cover" />}
        <span className="font-medium text-gray-900">{val}</span>
      </div>
    )},
    { key: 'description', label: 'Description', render: (val) => <span className="text-muted text-sm truncate max-w-xs block">{val || '—'}</span> },
    { key: 'productCount', label: 'Products', render: (val) => <span className="font-medium">{val || 0}</span> },
    { key: 'actions', label: 'Actions', render: (_, row) => (
      <div className="flex gap-2">
        <button onClick={() => openEdit(row)} className="p-1.5 text-gray-500 hover:text-brand-500 hover:bg-brand-50 rounded-lg transition-colors"><Edit2 size={15} /></button>
        <button onClick={() => setDeleteModal(row)} className="p-1.5 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={15} /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
          <p className="text-muted text-sm">{categories.length} categories</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><Plus size={16} /> Add Category</button>
      </div>

      <DataTable columns={columns} data={categories} loading={loading} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Category' : 'Add Category'} size="sm">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Name *</label>
            <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Description</label>
            <textarea className="input-field resize-none" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Image URL</label>
            <input className="input-field" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <span className="spinner w-4 h-4" /> : (editing ? 'Update' : 'Create')}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteModal} onClose={() => setDeleteModal(null)} title="Delete Category" size="sm">
        <p className="text-gray-600 mb-5">Delete <strong>{deleteModal?.name}</strong>? Products in this category will not be deleted.</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteModal(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white font-medium px-5 py-2.5 rounded-lg">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
