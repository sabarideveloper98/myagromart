import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { setCart } from '../../redux/slices/cartSlice';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Package
} from 'lucide-react';

const CartPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { addToast } = useToast();
  const { cart } = useSelector((state) => state.cart);
  const [loading, setLoading] = useState(false);

  const fetchCart = async () => {
    try {
      const response = await api.get('/cart');
      if (response.data.success) {
        dispatch(setCart(response.data.cart));
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleUpdateQuantity = async (itemId, newQty) => {
    try {
      const response = await api.put(`/cart/item/${itemId}`, { quantity: newQty });
      if (response.data.success) {
        dispatch(setCart(response.data.cart));
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to update quantity', 'error');
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      const response = await api.delete(`/cart/item/${itemId}`);
      if (response.data.success) {
        dispatch(setCart(response.data.cart));
        addToast('Item removed from cart', 'info');
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to remove item', 'error');
    }
  };

  const items = cart?.items || [];
  const totalAmount = cart?.totalAmount || 0;
  const shippingFee = totalAmount > 999 || totalAmount === 0 ? 0 : 99;
  const grandTotal = totalAmount + shippingFee;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Your Cart</h1>
          <p className="text-xs text-slate-500 mt-1">Review items before proceeding to checkout</p>
        </div>
        <Link to="/catalog" className="text-xs font-bold text-emerald-600 hover:text-emerald-700">
          + Add More Products
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center space-y-4 border border-slate-100 max-w-xl mx-auto">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-800">Your cart is currently empty</h2>
          <p className="text-xs text-slate-500">
            Explore our wide range of fertilizers, hybrid seeds, and combo packs.
          </p>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white font-bold rounded-2xl text-xs hover:bg-emerald-700 transition-all shadow-md shadow-emerald-600/20"
          >
            <span>Start Shopping</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Cart Items List */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => {
              const isCombo = item.itemType === 'Combo' || !!item.combo;
              const productData = isCombo ? item.combo : item.product;

              if (!productData) return null;

              return (
                <div
                  key={item._id}
                  className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    <img
                      src={productData.images?.[0] || 'https://images.unsplash.com/photo-1592417817098-8f3d6ef23a07?w=200&auto=format&fit=crop'}
                      alt={productData.name}
                      className="w-20 h-20 rounded-2xl object-cover border border-slate-100 shrink-0"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {isCombo ? (
                          <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                            <Sparkles className="w-3 h-3 fill-amber-700" /> Combo Pack
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                            {productData.unit || 'Standard'}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{productData.name}</h3>
                      <p className="text-xs text-slate-500 font-semibold">₹{item.price} each</p>
                    </div>
                  </div>

                  {/* Quantity & Controls */}
                  <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-0 border-slate-100">
                    <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50">
                      <button
                        onClick={() => handleUpdateQuantity(item._id, item.quantity - 1)}
                        className="p-2 text-slate-600 hover:bg-slate-200 rounded-l-xl"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-bold text-slate-900">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQuantity(item._id, item.quantity + 1)}
                        className="p-2 text-slate-600 hover:bg-slate-200 rounded-r-xl"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-base font-extrabold text-slate-900">
                      ₹{item.price * item.quantity}
                    </span>

                    <button
                      onClick={() => handleRemoveItem(item._id)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary Card */}
          <div className="lg:col-span-4">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6 sticky top-24">
              <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">Order Summary</h2>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900">₹{totalAmount}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Estimated Delivery Charge</span>
                  <span className="font-semibold text-slate-900">
                    {shippingFee === 0 ? <span className="text-emerald-600 font-bold">FREE</span> : `₹${shippingFee}`}
                  </span>
                </div>
                {totalAmount <= 999 && (
                  <p className="text-[11px] text-amber-700 bg-amber-50 p-2 rounded-xl border border-amber-100">
                    Add items worth ₹{1000 - totalAmount} more for FREE Express Delivery!
                  </p>
                )}
                <div className="border-t border-slate-100 pt-3 flex justify-between text-sm font-bold text-slate-900">
                  <span>Total Amount Payable</span>
                  <span className="text-lg font-extrabold text-emerald-700">₹{grandTotal}</span>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-2xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="pt-2 text-[11px] text-slate-400 space-y-1.5 border-t border-slate-100">
                <div className="flex items-center gap-1.5 text-slate-600">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Secured by Razorpay HMAC Signature</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
