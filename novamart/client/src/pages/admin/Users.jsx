import React, { useState, useEffect } from 'react';
import { Search, Trash2, Shield, User } from 'lucide-react';
import { adminService } from '../../services/adminService';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import { formatDate } from '../../utils/formatters';
import toast from '../../utils/toast';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteModal, setDeleteModal] = useState(null);

  const fetchUsers = () => {
    setLoading(true);
    adminService.getAllUsers({ search })
      .then(({ data }) => setUsers(data.users || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, [search]);

  const handleRoleToggle = async (user) => {
    const newRole = user.role === 'admin' ? 'customer' : 'admin';
    try {
      await adminService.updateUserRole(user._id, newRole);
      toast.success('Role updated');
      fetchUsers();
    } catch {
      toast.error('Failed to update role');
    }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    try {
      await adminService.deleteUser(deleteModal._id);
      toast.success('User deleted');
      setDeleteModal(null);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const columns = [
    { key: 'name', label: 'Name', render: (val, row) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-brand-500 rounded-full flex items-center justify-center">
          <span className="text-white text-xs font-semibold">{val?.charAt(0).toUpperCase()}</span>
        </div>
        <span className="font-medium text-gray-900">{val}</span>
      </div>
    )},
    { key: 'email', label: 'Email', render: (val) => <span className="text-muted">{val}</span> },
    { key: 'role', label: 'Role', render: (val) => (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${val === 'admin' ? 'bg-brand-100 text-brand-700' : 'bg-gray-100 text-gray-700'}`}>
        {val}
      </span>
    )},
    { key: 'createdAt', label: 'Joined', render: (val) => <span className="text-sm">{formatDate(val)}</span> },
    { key: 'actions', label: 'Actions', render: (_, row) => (
      <div className="flex gap-2">
        <button onClick={() => handleRoleToggle(row)} className={`p-1.5 rounded-lg transition-colors ${row.role === 'admin' ? 'text-brand-500 hover:bg-brand-50' : 'text-gray-500 hover:text-brand-500 hover:bg-brand-50'}`} title="Toggle admin role">
          {row.role === 'admin' ? <Shield size={15} /> : <User size={15} />}
        </button>
        <button onClick={() => setDeleteModal(row)} className="p-1.5 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={15} /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
        <p className="text-muted text-sm">{users.length} users</p>
      </div>

      <div className="relative max-w-sm">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users…" className="input-field pl-10 py-2 text-sm" />
      </div>

      <DataTable columns={columns} data={users} loading={loading} />

      <Modal open={!!deleteModal} onClose={() => setDeleteModal(null)} title="Delete User" size="sm">
        <p className="text-gray-600 mb-5">Delete <strong>{deleteModal?.name}</strong>? This will permanently remove their account.</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteModal(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white font-medium px-5 py-2.5 rounded-lg">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
