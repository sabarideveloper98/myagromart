import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Sparkles, AlertTriangle } from 'lucide-react';
import RatingStars from '../common/RatingStars';

const ProductCard = ({ product, onAddToCart }) => {
  const isLowStock = product.stock > 0 && product.stock <= 10;
  const isOutOfStock = product.stock === 0;

  const displayPrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const hasDiscount = product.discountPrice > 0 && product.discountPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  return (
    <div className="group bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden relative">
      {/* Discount / Low Stock Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 items-start">
        {hasDiscount && (
          <span className="bg-rose-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-xs">
            {discountPercent}% OFF
          </span>
        )}
        {isLowStock && (
          <span className="bg-amber-500 text-slate-900 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
            <AlertTriangle className="w-3 h-3" /> Only {product.stock} left
          </span>
        )}
      </div>

      {/* Image Thumbnail */}
      <Link to={`/product/${product._id}`} className="block relative aspect-4/3 overflow-hidden bg-slate-100">
        <img
          src={product.images?.[0] || 'https://images.unsplash.com/photo-1592417817098-8f3d6ef23a07?w=500&auto=format&fit=crop'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {isOutOfStock && (
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center">
            <span className="bg-rose-600 text-white text-xs font-extrabold uppercase px-3 py-1 rounded-full tracking-wider">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Category & Fertilizer Type Badges */}
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
              {Array.isArray(product.category) 
                ? product.category.map(c => c.name).join(', ') 
                : (product.category?.name || 'Agri Product')}
            </span>
            <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
              {product.fertilizerType}
            </span>
          </div>

          {/* Title */}
          <Link to={`/product/${product._id}`}>
            <h3 className="text-sm font-bold text-slate-900 line-clamp-2 hover:text-emerald-600 transition-colors leading-snug">
              {product.name}
            </h3>
          </Link>

          {/* Unit & Rating */}
          <div className="flex items-center justify-between mt-2 text-xs">
            <span className="text-slate-500 font-medium">{product.unit}</span>
            <RatingStars rating={product.averageRating} numReviews={product.numReviews} size="xs" />
          </div>
        </div>

        {/* Price & Action Button */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-extrabold text-slate-900">₹{displayPrice}</span>
              {hasDiscount && (
                <span className="text-xs text-slate-400 line-through font-medium">₹{product.price}</span>
              )}
            </div>
            <span className="text-[10px] text-emerald-600 font-medium block">Inclusive of taxes</span>
          </div>

          <button
            onClick={() => onAddToCart(product)}
            disabled={isOutOfStock}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              isOutOfStock
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 active:scale-95'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
