import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setCart } from '../../redux/slices/cartSlice';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import RatingStars from '../../components/common/RatingStars';
import Modal from '../../components/common/Modal';
import {
  ShoppingCart,
  Plus,
  Minus,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Star,
  FileText,
  Sprout,
  Truck
} from 'lucide-react';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { addToast } = useToast();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Review modal state
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [userRating, setUserRating] = useState(5);
  const [userComment, setUserComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const [prodRes, revRes] = await Promise.all([
          api.get(`/products/${id}`),
          api.get(`/reviews/${id}`)
        ]);

        if (prodRes.data.success) {
          setProduct(prodRes.data.product);
          setSelectedImage(prodRes.data.product.images?.[0] || '');
        }
        if (revRes.data.success) {
          setReviews(revRes.data.reviews);
        }
      } catch (error) {
        console.error('Error loading product details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleQuantityChange = (delta) => {
    const newQty = quantity + delta;
    if (newQty >= 1 && newQty <= (product?.stock || 10)) {
      setQuantity(newQty);
    }
  };

  const handleAddToCart = async () => {
    try {
      const response = await api.post('/cart/add', {
        productId: product._id,
        itemType: 'Product',
        quantity
      });
      if (response.data.success) {
        dispatch(setCart(response.data.cart));
        addToast(`Added ${quantity} x "${product.name}" to cart!`, 'success');
      }
    } catch (error) {
      if (error.response?.status === 401) {
        addToast('Please sign in to add items to cart', 'info');
        navigate('/login');
      } else {
        addToast(error.response?.data?.message || 'Failed to add to cart', 'error');
      }
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!userComment.trim()) {
      addToast('Please write a review comment', 'error');
      return;
    }

    setSubmittingReview(true);
    try {
      const response = await api.post('/reviews', {
        productId: product._id,
        rating: userRating,
        comment: userComment
      });

      if (response.data.success) {
        addToast('Review submitted successfully!', 'success');
        setReviewModalOpen(false);
        setUserComment('');

        // Refresh reviews & product
        const [pRes, rRes] = await Promise.all([
          api.get(`/products/${id}`),
          api.get(`/reviews/${id}`)
        ]);
        if (pRes.data.success) setProduct(pRes.data.product);
        if (rRes.data.success) setReviews(rRes.data.reviews);
      }
    } catch (error) {
      if (error.response?.status === 401) {
        addToast('Please sign in to write a review', 'info');
        navigate('/login');
      } else {
        addToast(error.response?.data?.message || 'Failed to submit review', 'error');
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-500 animate-pulse">
        Loading product details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-700">
        Product not found.
      </div>
    );
  }

  const isLowStock = product.stock > 0 && product.stock <= 10;
  const isOutOfStock = product.stock === 0;
  const displayPrice = product.discountPrice > 0 ? product.discountPrice : product.price;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Product Top Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-sm">
        {/* Left Column: Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-4/3 rounded-2xl bg-slate-100 overflow-hidden border border-slate-200">
            <img
              src={selectedImage || product.images?.[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Thumbnail list */}
          {product.images?.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((imgUrl, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(imgUrl)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    selectedImage === imgUrl ? 'border-emerald-600 scale-95' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Info & Actions */}
        <div className="lg:col-span-6 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            {/* Badges */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                {Array.isArray(product.category) 
                  ? product.category.map(c => c.name).join(', ') 
                  : (product.category?.name || 'Agri Product')}
              </span>
              <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-3 py-1 rounded-full">
                {product.fertilizerType}
              </span>
              <span className="text-xs font-medium text-slate-400">SKU: {product.sku}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {product.name}
            </h1>

            {/* Brand & Ratings */}
            <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
              {product.brand && (
                <span>Brand: <strong className="text-slate-900">{product.brand.name}</strong></span>
              )}
              <RatingStars rating={product.averageRating} numReviews={product.numReviews} size="sm" />
            </div>

            {/* Price section */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-slate-900">₹{displayPrice}</span>
                {product.discountPrice > 0 && product.discountPrice < product.price && (
                  <span className="text-base text-slate-400 line-through">₹{product.price}</span>
                )}
                <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-md">
                  Unit: {product.unit}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">Taxes included. Free delivery on orders over ₹999.</p>
            </div>

            {/* Stock status */}
            <div>
              {isOutOfStock ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-rose-600 bg-rose-50 px-3 py-1.5 rounded-full">
                  <AlertTriangle className="w-4 h-4" /> Out of Stock
                </span>
              ) : isLowStock ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-full">
                  <AlertTriangle className="w-4 h-4 text-amber-500" /> Only {product.stock} units remaining in stock!
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> In Stock & Ready to Ship
                </span>
              )}
            </div>

            <p className="text-sm text-slate-600 leading-relaxed pt-2">
              {product.description}
            </p>

            {/* Suitable Crops */}
            {product.suitableCrops?.length > 0 && (
              <div className="space-y-1.5 pt-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Recommended Crops:</span>
                <div className="flex flex-wrap gap-1.5">
                  {product.suitableCrops.map((crop, idx) => (
                    <span key={idx} className="text-xs bg-slate-100 text-slate-700 font-medium px-2.5 py-1 rounded-lg">
                      🌾 {crop}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Add to Cart Actions */}
          <div className="pt-6 border-t border-slate-100 space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Quantity:</span>
              <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50">
                <button
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1 || isOutOfStock}
                  className="p-2.5 text-slate-600 hover:bg-slate-200 rounded-l-xl disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold text-slate-900">{quantity}</span>
                <button
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= product.stock || isOutOfStock}
                  className="p-2.5 text-slate-600 hover:bg-slate-200 rounded-r-xl disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className={`flex-1 py-4 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg transition-all ${
                  isOutOfStock
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/30'
                }`}
              >
                <ShoppingCart className="w-5 h-5" />
                <span>Add to Cart (₹{displayPrice * quantity})</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Composition & Usage Instructions Tabs/Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 space-y-3">
          <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
            <Sprout className="w-5 h-5 text-emerald-600" />
            <span>Composition & Active Ingredients</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {product.composition || 'Standard balanced formulation manufactured according to government fertilizer quality control standards.'}
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 space-y-3">
          <div className="flex items-center gap-2 text-teal-800 font-bold text-base">
            <FileText className="w-5 h-5 text-teal-600" />
            <span>Usage Instructions & Application Dosing</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {product.usageInstructions || 'Mix recommended dosage per acre in required quantity of water and spray during early morning or evening hours.'}
          </p>
        </div>
      </div>

      {/* Reviews & Ratings Section */}
      <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-100 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Farmer Reviews & Feedback</h2>
            <div className="flex items-center gap-2 mt-1">
              <RatingStars rating={product.averageRating} numReviews={product.numReviews} size="md" />
            </div>
          </div>

          <button
            onClick={() => setReviewModalOpen(true)}
            className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors"
          >
            Write a Review
          </button>
        </div>

        {/* Reviews List */}
        {reviews.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-4">No reviews yet for this product. Be the first farmer to review!</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((rev) => (
              <div key={rev._id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center">
                      {rev.userName?.charAt(0) || 'F'}
                    </div>
                    <span className="text-xs font-bold text-slate-900">{rev.userName}</span>
                  </div>
                  <RatingStars rating={rev.rating} showNumber={false} size="xs" />
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                <span className="text-[10px] text-slate-400 block">{new Date(rev.createdAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Modal */}
      <Modal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        title="Write a Product Review"
      >
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-2">Rating</label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setUserRating(star)}
                  className="p-1 hover:scale-110 transition-transform"
                >
                  <Star
                    className={`w-7 h-7 ${
                      star <= userRating
                        ? 'fill-amber-400 text-amber-400'
                        : 'fill-slate-100 text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Your Review Comment</label>
            <textarea
              rows={4}
              value={userComment}
              onChange={(e) => setUserComment(e.target.value)}
              placeholder="Share your experience regarding crop yield, effectiveness, or packaging..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:outline-hidden focus:border-emerald-500"
            ></textarea>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setReviewModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingReview}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProductDetailPage;
