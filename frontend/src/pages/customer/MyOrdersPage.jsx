import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Package, Truck, Calendar, ChevronRight, ShoppingBag } from 'lucide-react';

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get('/orders/my-orders');
        if (response.data.success) {
          setOrders(response.data.orders);
        }
      } catch (error) {
        console.error('Error loading my orders:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-3xl font-extrabold text-slate-900">My Orders & Tracking</h1>
        <p className="text-xs text-slate-500 mt-1">View past purchases, payment receipts, and delivery status</p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400">Loading your order history...</div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center space-y-4 border border-slate-100 max-w-xl mx-auto">
          <div className="w-16 h-16 mx-auto rounded-full bg-slate-100 text-slate-400 flex items-center justify-center">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-800">No orders placed yet</h2>
          <p className="text-xs text-slate-500">
            Browse our agricultural products or fertilizer combo deals to place your first order.
          </p>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white font-bold rounded-2xl text-xs hover:bg-emerald-700 transition-all shadow-md"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-md transition-shadow"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-slate-900">Order #{order._id}</span>
                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                      order.orderStatus === 'Delivered'
                        ? 'bg-emerald-100 text-emerald-800'
                        : order.orderStatus === 'Cancelled'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                  <span>{order.orderItems?.length || 0} Items</span>
                  <span className="font-extrabold text-slate-900 text-sm">₹{order.totalPrice}</span>
                </div>

                {/* Items Preview */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {order.orderItems?.map((item, idx) => (
                    <span key={idx} className="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
                      {item.name} (x{item.quantity})
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-3 md:pt-0 border-t md:border-0 border-slate-100">
                <Link
                  to={`/order-tracking/${order._id}`}
                  className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors flex items-center gap-2"
                >
                  <Truck className="w-4 h-4" />
                  <span>Track Package</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrdersPage;
