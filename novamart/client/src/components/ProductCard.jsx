import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Eye } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useNavigate } from 'react-router-dom';
import toast from '../utils/toast';

export default function ProductCard({ product }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const navigate = useNavigate();
  const [addingToCart, setAddingToCart] = useState(false);

  const wishlisted = isWishlisted(product._id);

  const discountedPrice = product.discount
    ? product.price * (1 - product.discount / 100)
    : product.price;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    try {
      setAddingToCart(true);
      await addToCart(product._id, 1);
      toast.success('Added to cart');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    await toggleWishlist(product._id);
  };

  return (
    <Link to={`/product/${product._id}`} className="group block">
      <div className="card overflow-hidden transition-all duration-300 group-hover:shadow-elevated group-hover:-translate-y-0.5">
        {/* Image */}
        <div className="relative overflow-hidden bg-gray-50 aspect-square">
          <img
            src={product.images?.[0] || `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop`}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {product.discount > 0 && (
              <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-semibold rounded-md">
                -{product.discount}%
              </span>
            )}
            {product.newArrival && (
              <span className="px-2 py-0.5 bg-brand-500 text-white text-xs font-semibold rounded-md">
                New
              </span>
            )}
            {product.stock === 0 && (
              <span className="px-2 py-0.5 bg-gray-700 text-white text-xs font-semibold rounded-md">
                Out of Stock
              </span>
            )}
          </div>

          {/* Quick actions */}
          <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-2 group-hover:translate-x-0">
            <button
              onClick={handleWishlist}
              className={`w-8 h-8 rounded-lg flex items-center justify-center shadow-elevated transition-colors ${
                wishlisted ? 'bg-red-500 text-white' : 'bg-white text-gray-600 hover:text-red-500'
              }`}
            >
              <Heart size={15} fill={wishlisted ? 'currentColor' : 'none'} />
            </button>
            <Link
              to={`/product/${product._id}`}
              className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-elevated text-gray-600 hover:text-brand-500 transition-colors"
            >
              <Eye size={15} />
            </Link>
          </div>

          {/* Add to cart overlay */}
          <div className="absolute bottom-0 inset-x-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <button
              onClick={handleAddToCart}
              disabled={addingToCart || product.stock === 0}
              className="w-full py-2 bg-navy text-white text-sm font-medium rounded-lg flex items-center justify-center gap-2 hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              {addingToCart ? (
                <div className="spinner w-4 h-4" />
              ) : (
                <>
                  <ShoppingCart size={15} />
                  {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <p className="text-xs text-muted font-medium mb-1 uppercase tracking-wide">{product.category?.name}</p>
          <h3 className="text-sm font-semibold text-gray-900 mb-2 line-clamp-2 leading-snug">{product.name}</h3>

          {/* Rating */}
          {product.rating?.count > 0 && (
            <div className="flex items-center gap-1 mb-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={12}
                    className={star <= Math.round(product.rating.average) ? 'text-amber-400' : 'text-gray-200'}
                    fill="currentColor"
                  />
                ))}
              </div>
              <span className="text-xs text-muted">({product.rating.count})</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="text-base font-bold text-gray-900">
              ${discountedPrice.toFixed(2)}
            </span>
            {product.discount > 0 && (
              <span className="text-sm text-muted line-through">${product.price.toFixed(2)}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
