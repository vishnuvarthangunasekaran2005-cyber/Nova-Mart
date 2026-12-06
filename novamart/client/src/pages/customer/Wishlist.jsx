import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import LoadingState from '../../components/LoadingState';
import { formatPrice } from '../../utils/formatters';
import toast from '../../utils/toast';

export default function Wishlist() {
  const { wishlist, loading, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleAddToCart = async (productId) => {
    try {
      await addToCart(productId, 1);
      toast.success('Added to cart');
    } catch {
      toast.error('Failed to add to cart');
    }
  };

  if (loading) return <LoadingState type="spinner" />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Wishlist</h1>

      {wishlist.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Heart size={28} className="text-red-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">Your wishlist is empty</h3>
          <p className="text-muted mb-6">Save products you love for later</p>
          <Link to="/shop" className="btn-primary inline-flex items-center gap-2">Browse Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {wishlist.map((item) => {
            const product = item.product || item;
            if (!product?._id) return null;
            const price = product.discount
              ? product.price * (1 - product.discount / 100)
              : product.price;

            return (
              <div key={product._id} className="card overflow-hidden group">
                <div className="relative aspect-square bg-gray-50 overflow-hidden">
                  <Link to={`/product/${product._id}`}>
                    <img
                      src={product.images?.[0] || `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop`}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </Link>
                  <button
                    onClick={() => toggleWishlist(product._id)}
                    className="absolute top-3 right-3 w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-card hover:bg-red-50 transition-colors"
                  >
                    <Trash2 size={15} className="text-red-500" />
                  </button>
                </div>
                <div className="p-4">
                  <p className="text-xs text-muted mb-0.5">{product.category?.name}</p>
                  <Link to={`/product/${product._id}`} className="font-semibold text-sm text-gray-900 hover:text-brand-500 line-clamp-2 block mb-3">
                    {product.name}
                  </Link>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900">{formatPrice(price)}</span>
                    <button
                      onClick={() => handleAddToCart(product._id)}
                      disabled={product.stock === 0}
                      className="p-2 bg-brand-50 text-brand-500 hover:bg-brand-500 hover:text-white rounded-lg transition-colors disabled:opacity-40"
                    >
                      <ShoppingCart size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
