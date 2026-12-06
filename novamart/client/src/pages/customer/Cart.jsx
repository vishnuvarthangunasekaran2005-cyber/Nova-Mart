import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import toast from '../../utils/toast';
import { formatPrice } from '../../utils/formatters';

export default function Cart() {
  const { cart, updateItem, removeItem, loading } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [updating, setUpdating] = useState({});

  const handleUpdate = async (itemId, quantity) => {
    if (quantity < 1) return;
    setUpdating((u) => ({ ...u, [itemId]: true }));
    try {
      await updateItem(itemId, quantity);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setUpdating((u) => ({ ...u, [itemId]: false }));
    }
  };

  const handleRemove = async (itemId) => {
    try {
      await removeItem(itemId);
      toast.info('Item removed');
    } catch {
      toast.error('Failed to remove item');
    }
  };

  const handleCheckout = () => {
    if (!user) { navigate('/login'); return; }
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 flex items-center justify-center">
        <div className="spinner text-brand-500 w-8 h-8" />
      </div>
    );
  }

  if (!cart?.items?.length) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-5">
          <ShoppingBag size={32} className="text-gray-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
        <p className="text-muted mb-8">Add some products to get started</p>
        <Link to="/shop" className="btn-primary inline-flex items-center gap-2">
          <ShoppingBag size={16} /> Start Shopping
        </Link>
      </div>
    );
  }

  const subtotal = cart.items.reduce((sum, item) => {
    const price = item.product?.discount
      ? item.product.price * (1 - item.product.discount / 100)
      : item.product?.price || 0;
    return sum + price * item.quantity;
  }, 0);

  const shipping = subtotal >= 50 ? 0 : 9.99;
  const total = subtotal + shipping;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item) => {
            const product = item.product;
            if (!product) return null;
            const price = product.discount
              ? product.price * (1 - product.discount / 100)
              : product.price;

            return (
              <div key={item._id} className="card p-5 flex gap-4">
                <Link to={`/product/${product._id}`} className="flex-shrink-0">
                  <img
                    src={product.images?.[0] || `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop`}
                    alt={product.name}
                    className="w-20 h-20 rounded-xl object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-4">
                    <div>
                      <p className="text-xs text-muted mb-0.5">{product.category?.name}</p>
                      <Link to={`/product/${product._id}`} className="font-semibold text-gray-900 hover:text-brand-500 transition-colors line-clamp-2">
                        {product.name}
                      </Link>
                    </div>
                    <button
                      onClick={() => handleRemove(item._id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center border border-border rounded-lg overflow-hidden">
                      <button
                        onClick={() => handleUpdate(item._id, item.quantity - 1)}
                        disabled={updating[item._id] || item.quantity <= 1}
                        className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors disabled:opacity-40"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">
                        {updating[item._id] ? <span className="spinner w-3 h-3" /> : item.quantity}
                      </span>
                      <button
                        onClick={() => handleUpdate(item._id, item.quantity + 1)}
                        disabled={updating[item._id] || item.quantity >= product.stock}
                        className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors disabled:opacity-40"
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="font-bold text-gray-900">{formatPrice(price * item.quantity)}</p>
                      {item.quantity > 1 && (
                        <p className="text-xs text-muted">{formatPrice(price)} each</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div>
          <div className="card p-6 sticky top-24">
            <h2 className="font-semibold text-gray-900 mb-5">Order Summary</h2>

            <div className="space-y-3 mb-5">
              <div className="flex justify-between text-sm">
                <span className="text-muted">Subtotal ({cart.itemCount} items)</span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted">Shipping</span>
                <span className={shipping === 0 ? 'text-green-600 font-medium' : 'font-medium'}>
                  {shipping === 0 ? 'Free' : formatPrice(shipping)}
                </span>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-muted bg-amber-50 text-amber-700 px-3 py-2 rounded-lg">
                  Add {formatPrice(50 - subtotal)} more for free shipping
                </p>
              )}
              <div className="border-t border-border pt-3 flex justify-between">
                <span className="font-semibold text-gray-900">Total</span>
                <span className="text-xl font-bold text-gray-900">{formatPrice(total)}</span>
              </div>
            </div>

            <button onClick={handleCheckout} className="btn-primary w-full flex items-center justify-center gap-2 py-3">
              Proceed to Checkout <ArrowRight size={16} />
            </button>

            <Link to="/shop" className="block text-center text-sm text-brand-500 hover:text-brand-600 mt-4 font-medium">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
