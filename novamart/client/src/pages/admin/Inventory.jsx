import React, { useState, useEffect } from 'react';
import { AlertTriangle, Edit2, Check } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatPrice } from '../../utils/formatters';
import toast from '../../utils/toast';

export default function AdminInventory() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState({});
  const [saving, setSaving] = useState({});
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    adminService.getInventory()
      .then(({ data }) => setInventory(data.products || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = inventory.filter((p) => {
    if (filter === 'low') return p.stock > 0 && p.stock <= 10;
    if (filter === 'out') return p.stock === 0;
    return true;
  });

  const handleStockEdit = (id, val) => setEditing((e) => ({ ...e, [id]: val }));

  const handleStockSave = async (product) => {
    const newStock = parseInt(editing[product._id]);
    if (isNaN(newStock) || newStock < 0) { toast.error('Invalid stock value'); return; }
    try {
      setSaving((s) => ({ ...s, [product._id]: true }));
      await adminService.updateStock(product._id, newStock);
      setInventory((inv) => inv.map((p) => p._id === product._id ? { ...p, stock: newStock } : p));
      setEditing((e) => { const ne = { ...e }; delete ne[product._id]; return ne; });
      toast.success('Stock updated');
    } catch {
      toast.error('Failed to update stock');
    } finally {
      setSaving((s) => ({ ...s, [product._id]: false }));
    }
  };

  const lowStockCount = inventory.filter((p) => p.stock > 0 && p.stock <= 10).length;
  const outOfStockCount = inventory.filter((p) => p.stock === 0).length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
        <p className="text-muted text-sm">{inventory.length} products</p>
      </div>

      {/* Alerts */}
      {(lowStockCount > 0 || outOfStockCount > 0) && (
        <div className="flex gap-4 flex-wrap">
          {outOfStockCount > 0 && (
            <div className="flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-200 rounded-xl">
              <AlertTriangle size={16} className="text-red-500" />
              <span className="text-sm font-medium text-red-700">{outOfStockCount} products out of stock</span>
            </div>
          )}
          {lowStockCount > 0 && (
            <div className="flex items-center gap-2 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl">
              <AlertTriangle size={16} className="text-amber-500" />
              <span className="text-sm font-medium text-amber-700">{lowStockCount} products low on stock</span>
            </div>
          )}
        </div>
      )}

      {/* Filter */}
      <div className="flex gap-2">
        {[['all', 'All Products'], ['low', 'Low Stock'], ['out', 'Out of Stock']].map(([val, label]) => (
          <button
            key={val}
            onClick={() => setFilter(val)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === val ? 'bg-brand-500 text-white' : 'bg-white border border-border text-gray-600 hover:bg-gray-50'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-gray-50/50">
                {['Product', 'Category', 'Price', 'Current Stock', 'Update Stock', 'Status'].map((h) => (
                  <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-muted uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} className="px-5 py-4"><div className="h-4 bg-gray-200 rounded w-3/4" /></td>
                    ))}
                  </tr>
                ))
              ) : filtered.map((product) => (
                <tr key={product._id} className="hover:bg-gray-50/50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <img src={product.images?.[0] || `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=40&h=40&fit=crop`} alt="" className="w-9 h-9 rounded-lg object-cover" />
                      <span className="font-medium max-w-[200px] truncate">{product.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-muted">{product.category?.name}</td>
                  <td className="px-5 py-4 font-medium">{formatPrice(product.price)}</td>
                  <td className="px-5 py-4">
                    <span className={`font-bold ${product.stock === 0 ? 'text-red-600' : product.stock <= 10 ? 'text-amber-600' : 'text-gray-900'}`}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        value={editing[product._id] !== undefined ? editing[product._id] : product.stock}
                        onChange={(e) => handleStockEdit(product._id, e.target.value)}
                        className="w-20 px-2.5 py-1.5 border border-border rounded-lg text-sm focus:outline-none focus:border-brand-500"
                      />
                      {editing[product._id] !== undefined && (
                        <button onClick={() => handleStockSave(product)} disabled={saving[product._id]} className="p-1.5 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors">
                          {saving[product._id] ? <span className="spinner w-3.5 h-3.5" /> : <Check size={14} />}
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${product.stock === 0 ? 'bg-red-100 text-red-700' : product.stock <= 10 ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                      {product.stock === 0 ? 'Out of Stock' : product.stock <= 10 ? 'Low Stock' : 'In Stock'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
