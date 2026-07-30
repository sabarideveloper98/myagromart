import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Clock,
  CheckCircle2,
  Package,
  Truck,
  MapPin,
  XCircle,
  ChevronLeft
} from 'lucide-react';

const OrderTrackingPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await api.get(`/orders/${id}`);
        if (response.data.success) {
          setOrder(response.data.order);
        }
      } catch (error) {
        console.error('Error fetching order for tracking:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return <div className="max-w-4xl mx-auto px-4 py-16 text-center text-slate-500">Loading tracking timeline...</div>;
  }

  if (!order) {
    return <div className="max-w-4xl mx-auto px-4 py-16 text-center text-slate-700">Order record not found.</div>;
  }

  const steps = ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered'];
  const currentStepIndex = steps.indexOf(order.orderStatus);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <Link to="/my-orders" className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Order Tracking Timeline</h1>
            <p className="text-xs text-slate-500 font-mono mt-0.5">Order ID: #{order._id}</p>
          </div>
        </div>

        <span
          className={`text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider ${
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

      {/* Progress Timeline Stepper */}
      {order.orderStatus !== 'Cancelled' && (
        <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-100 shadow-sm space-y-8">
          <div className="relative flex items-center justify-between">
            {/* Background line */}
            <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 -translate-y-1/2 z-0"></div>
            <div
              className="absolute top-1/2 left-0 h-1 bg-emerald-600 -translate-y-1/2 z-0 transition-all duration-500"
              style={{
                width: `${(Math.max(0, currentStepIndex) / (steps.length - 1)) * 100}%`
              }}
            ></div>

            {steps.map((step, idx) => {
              const isCompleted = idx <= currentStepIndex;
              const isCurrent = idx === currentStepIndex;

              return (
                <div key={step} className="relative z-10 flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                      isCompleted
                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                        : 'bg-slate-200 text-slate-500'
                    } ${isCurrent ? 'ring-4 ring-emerald-200 scale-110' : ''}`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                  </div>
                  <span
                    className={`text-[11px] font-bold mt-2 ${
                      isCompleted ? 'text-emerald-800' : 'text-slate-400'
                    }`}
                  >
                    {step}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Timestamped Log Entries */}
          <div className="pt-6 border-t border-slate-100 space-y-3">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Tracking Activity Logs</h3>
            <div className="space-y-2">
              {order.trackingTimeline?.map((log, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 text-xs">
                  <div className="w-2 h-2 rounded-full bg-emerald-600 mt-1.5 shrink-0"></div>
                  <div className="flex-1 flex justify-between">
                    <span className="font-semibold text-slate-800">{log.message}</span>
                    <span className="text-[10px] text-slate-400 font-medium ml-2">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Order Items & Shipping Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 space-y-3 text-xs">
          <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">Items Ordered</h3>
          <div className="space-y-3">
            {order.orderItems?.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={item.image || 'https://images.unsplash.com/photo-1592417817098-8f3d6ef23a07?w=100&auto=format&fit=crop'}
                    alt=""
                    className="w-10 h-10 rounded-lg object-cover"
                  />
                  <div>
                    <span className="font-bold text-slate-900 block">{item.name}</span>
                    <span className="text-slate-400">Qty: {item.quantity}</span>
                  </div>
                </div>
                <span className="font-bold text-slate-900">₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 space-y-3 text-xs">
          <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">Delivery Destination</h3>
          <p className="text-slate-600 leading-relaxed">
            <strong className="text-slate-900">{order.shippingAddress?.fullName}</strong><br />
            Phone: {order.shippingAddress?.phone}<br />
            Address: {order.shippingAddress?.street}, {order.shippingAddress?.villageOrCity}, {order.shippingAddress?.district}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
          </p>
        </div>
      </div>
    </div>
  );
};

export default OrderTrackingPage;
