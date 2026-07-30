import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { CheckCircle2, Package, ArrowRight, Truck } from 'lucide-react';

const OrderSuccessPage = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await api.get(`/orders/${orderId}`);
        if (response.data.success) {
          setOrder(response.data.order);
        }
      } catch (error) {
        console.error('Error loading order success:', error);
      }
    };
    fetchOrder();
  }, [orderId]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
      <div className="w-20 h-20 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 animate-bounce-short">
        <CheckCircle2 className="w-12 h-12 stroke-[2.5]" />
      </div>

      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900">Order Confirmed!</h1>
        <p className="text-sm text-slate-600">
          Thank you for ordering with AgroMart. Your payment was verified and your order is being processed.
        </p>
        <span className="text-xs font-mono font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full inline-block mt-2">
          Order ID: {orderId}
        </span>
      </div>

      {order && (
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-left space-y-4 max-w-lg mx-auto text-xs">
          <div className="flex justify-between border-b border-slate-100 pb-3 font-bold text-slate-900">
            <span>Payment Method: {order.paymentMethod}</span>
            <span className="text-emerald-600">Paid: ₹{order.totalPrice}</span>
          </div>

          <div className="space-y-2">
            <span className="font-bold text-slate-700 block">Deliver To:</span>
            <p className="text-slate-600">
              {order.shippingAddress?.fullName} ({order.shippingAddress?.phone})<br />
              {order.shippingAddress?.street}, {order.shippingAddress?.villageOrCity}, {order.shippingAddress?.district}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
        <Link
          to={`/order-tracking/${orderId}`}
          className="w-full sm:w-auto px-6 py-3 bg-emerald-600 text-white font-bold text-xs rounded-2xl shadow-lg hover:bg-emerald-700 transition-all flex items-center justify-center gap-2"
        >
          <Truck className="w-4 h-4" />
          <span>Track Order Progress</span>
        </Link>
        <Link
          to="/catalog"
          className="w-full sm:w-auto px-6 py-3 bg-slate-100 text-slate-700 font-bold text-xs rounded-2xl hover:bg-slate-200 transition-colors"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
