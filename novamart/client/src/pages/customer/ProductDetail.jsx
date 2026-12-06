import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, Heart, Star, Minus, Plus, ChevronRight, Check, Truck, Shield, RotateCcw } from 'lucide-react';
import { productService } from '../../services/productService';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import RatingStars from '../../components/RatingStars';
import ProductGrid from '../../components/ProductGrid';
import LoadingState from '../../components/LoadingState';
import toast from '../../utils/toast';
import { formatDate } from '../../utils/formatters';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setActiveImage(0);
      try {
        const [prodRes, relRes, revRes] = await Promise.all([
          productService.getProduct(id),
          productService.getRelated(id),
          productService.getReviews(id),
        ]);
        setProduct(prodRes.data.product);
        setRelated(relRes.data.products || []);
        setReviews(revRes.data.reviews || []);
      } catch {
        navigate('/shop');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) return <LoadingState type="spinner" />;
  if (!product) return null;

  const discountedPrice = product.discount
    ? product.price * (1 - product.discount / 100)
    : product.price;

  const images = product.images?.length > 0
    ? product.images
    : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop'];

  const handleAddToCart = async () => {
    if (!user) { navigate('/login'); return; }
    try {
      setAddingToCart(true);
      await addToCart(product._id, quantity);
      toast.success('Added to cart');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlist = async () => {
    if (!user) { navigate('/login'); return; }
    await toggleWishlist(product._id);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    try {
      setSubmittingReview(true);
      await productService.submitReview(id, reviewForm);
      const { data } = await productService.getReviews(id);
      setReviews(data.reviews || []);
      setReviewForm({ rating: 5, comment: '' });
      toast.success('Review submitted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted mb-8">
        <Link to="/" className="hover:text-gray-700">Home</Link>
        <ChevronRight size={14} />
        <Link to="/shop" className="hover:text-gray-700">Shop</Link>
        <ChevronRight size={14} />
        <span className="text-gray-900 font-medium truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Product */}
      <div className="grid lg:grid-cols-2 gap-12 mb-16">
        {/* Images */}
        <div className="space-y-3">
          <div className="relative bg-gray-50 rounded-2xl overflow-hidden aspect-square">
            <img
              src={images[activeImage]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.discount > 0 && (
              <span className="absolute top-4 left-4 px-3 py-1 bg-red-500 text-white text-sm font-bold rounded-lg">
                -{product.discount}%
              </span>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${i === activeImage ? 'border-brand-500' : 'border-border hover:border-gray-300'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="mb-2">
            <span className="text-sm text-brand-500 font-medium">{product.category?.name}</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-3">{product.name}</h1>

          {/* Rating */}
          <div className="flex items-center gap-3 mb-5">
            <RatingStars rating={Math.round(product.rating?.average || 0)} count={product.rating?.count || 0} size={16} />
            <span className="text-sm text-muted">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-4 mb-6">
            <span className="text-4xl font-bold text-gray-900">${discountedPrice.toFixed(2)}</span>
            {product.discount > 0 && (
              <>
                <span className="text-xl text-muted line-through">${product.price.toFixed(2)}</span>
                <span className="px-2.5 py-1 bg-red-50 text-red-600 text-sm font-bold rounded-lg">
                  Save ${(product.price - discountedPrice).toFixed(2)}
                </span>
              </>
            )}
          </div>

          {/* Stock */}
          <div className="flex items-center gap-2 mb-6">
            {product.stock > 0 ? (
              <>
                <div className="w-2 h-2 bg-green-500 rounded-full" />
                <span className="text-sm text-green-700 font-medium">
                  {product.stock < 10 ? `Only ${product.stock} left in stock!` : 'In Stock'}
                </span>
              </>
            ) : (
              <>
                <div className="w-2 h-2 bg-red-500 rounded-full" />
                <span className="text-sm text-red-600 font-medium">Out of Stock</span>
              </>
            )}
          </div>

          {/* Description */}
          <p className="text-gray-600 leading-relaxed mb-8">{product.description}</p>

          {/* Quantity */}
          <div className="flex items-center gap-4 mb-6">
            <span className="text-sm font-medium text-gray-700">Quantity</span>
            <div className="flex items-center border border-border rounded-xl overflow-hidden">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-10 h-10 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors disabled:opacity-30"
                disabled={quantity <= 1}
              >
                <Minus size={15} />
              </button>
              <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="w-10 h-10 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors disabled:opacity-30"
                disabled={quantity >= product.stock}
              >
                <Plus size={15} />
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mb-8">
            <button
              onClick={handleAddToCart}
              disabled={addingToCart || product.stock === 0}
              className="btn-primary flex-1 flex items-center justify-center gap-2 py-3"
            >
              {addingToCart ? <div className="spinner w-5 h-5" /> : <ShoppingCart size={18} />}
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <button
              onClick={handleWishlist}
              className={`p-3 rounded-lg border transition-all ${isWishlisted(product._id) ? 'bg-red-50 border-red-200 text-red-500' : 'border-border hover:border-gray-300 text-gray-500 hover:text-red-500'}`}
            >
              <Heart size={20} fill={isWishlisted(product._id) ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Features */}
          <div className="bg-gray-50 rounded-2xl p-5 space-y-3">
            {[
              { icon: Truck, text: 'Free delivery on orders over $50' },
              { icon: RotateCcw, text: '30-day hassle-free returns' },
              { icon: Shield, text: '2-year manufacturer warranty' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <Icon size={16} className="text-brand-500 flex-shrink-0" />
                <span className="text-sm text-gray-600">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="mb-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Customer Reviews</h2>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-5">
            {reviews.length === 0 ? (
              <div className="card p-8 text-center text-muted">
                No reviews yet. Be the first to review this product!
              </div>
            ) : (
              reviews.map((review) => (
                <div key={review._id} className="card p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-brand-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-semibold">
                          {review.user?.name?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{review.user?.name}</p>
                        <p className="text-xs text-muted">{formatDate(review.createdAt)}</p>
                      </div>
                    </div>
                    <RatingStars rating={review.rating} size={14} />
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{review.comment}</p>
                </div>
              ))
            )}
          </div>

          {/* Write Review */}
          <div>
            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 mb-4">Write a Review</h3>
              {!user ? (
                <p className="text-sm text-muted">
                  <Link to="/login" className="text-brand-500 font-medium">Sign in</Link> to write a review.
                </p>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Your Rating</label>
                    <RatingStars
                      rating={reviewForm.rating}
                      interactive
                      onChange={(r) => setReviewForm((f) => ({ ...f, rating: r }))}
                      size={22}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Comment</label>
                    <textarea
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                      className="input-field resize-none"
                      rows={4}
                      placeholder="Share your experience…"
                      required
                    />
                  </div>
                  <button type="submit" disabled={submittingReview} className="btn-primary w-full">
                    {submittingReview ? <span className="spinner w-4 h-4 mx-auto" /> : 'Submit Review'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Related Products</h2>
          <ProductGrid products={related.slice(0, 4)} />
        </div>
      )}
    </div>
  );
}
