import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShoppingCart, CheckCircle, Gift } from 'lucide-react';

const ComboCard = ({ combo, onAddToCart }) => {
  return (
    <div className="group bg-gradient-to-br from-amber-500/5 via-emerald-500/5 to-white rounded-3xl border-2 border-amber-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden relative">
      {/* Featured Badge */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-amber-600 text-white text-[11px] font-extrabold px-3 py-1 rounded-full shadow-md">
        <Sparkles className="w-3.5 h-3.5 fill-white" />
        <span>SAVE {combo.savingsPercentage}% BUNDLE</span>
      </div>

      {/* Image Thumbnail */}
      <div className="relative aspect-16/9 overflow-hidden bg-slate-100">
        <img
          src={combo.images?.[0] || 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=600&auto=format&fit=crop'}
          alt={combo.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent"></div>
        <div className="absolute bottom-3 left-3 right-3 text-white text-xs font-semibold flex items-center gap-1.5">
          <Gift className="w-4 h-4 text-amber-300" />
          <span>Target Crop: {combo.targetCrop || 'All Crops'}</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 line-clamp-1 group-hover:text-emerald-700 transition-colors">
            {combo.name}
          </h3>
          <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
            {combo.description}
          </p>

          {/* Bundled Items Preview */}
          <div className="mt-3 bg-white/80 p-3 rounded-2xl border border-amber-100 space-y-1.5">
            <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider block">
              Pack Includes ({combo.products?.length || 0} Items):
            </span>
            <ul className="space-y-1">
              {combo.products?.map((item, idx) => (
                <li key={idx} className="text-xs text-slate-700 flex items-center gap-1.5 truncate">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate">{item.product?.name || 'Agri Item'}</span>
                  <span className="text-[10px] text-slate-400 font-bold">x{item.quantity}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Pricing & Add to Cart */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-extrabold text-slate-900">₹{combo.comboPrice}</span>
              <span className="text-xs text-slate-400 line-through font-medium">
                ₹{combo.originalPrice}
              </span>
            </div>
            <span className="text-[10px] font-bold text-emerald-600">
              Instant Savings of ₹{combo.originalPrice - combo.comboPrice}
            </span>
          </div>

          <button
            onClick={() => onAddToCart(combo)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-amber-500/20 active:scale-95 transition-all"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Get Combo</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ComboCard;
