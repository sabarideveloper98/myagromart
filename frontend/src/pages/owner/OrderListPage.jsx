import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/common/Modal';
import { ShoppingBag, Eye, Truck, CheckCircle2, Clock } from 'lucide-react';

const OrderListPage = () => {
  const { addToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  // Selected Order Modal
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const url = statusFilter ? `/orders/all?status=${statusFilter}` : '/orders/all';
      const response = await api.get(url);
      if (response.data.success) {
        setOrders(response.data.orders);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const response = await api.put(`/orders/${orderId}/status`, { status: newStatus });
      if (response.data.success) {
        addToast(`Order #${orderId} status updated to ${newStatus}`, 'success');
        fetchOrders();
        if (selectedOrder && selectedOrder._id === orderId) {
          setSelectedOrder(response.data.order);
        }
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to update order status', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Order Management</h1>
          <p className="text-xs text-slate-500 mt-1">Review customer purchases, dispatch packages, and update delivery tracking status</p>
        </div>

        {/* Status Filter Buttons */}
        <div className="flex flex-row overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 text-xs w-full sm:w-auto min-w-0">
          <button
            onClick={() => setStatusFilter('')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              !statusFilter ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Orders
          </button>
          {['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-xl font-bold transition-colors ${
                statusFilter === status ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Orders List */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xs overflow-hidden">
        
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-100">
                <th className="p-4">Order ID & Date</th>
                <th className="p-4">Customer Details</th>
                <th className="p-4">Total Amount</th>
                <th className="p-4">Order Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="5" className="p-6 text-center text-slate-400">Loading orders...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan="5" className="p-6 text-center text-slate-400">No orders found.</td></tr>
              ) : (
                orders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4">
                      <span className="font-mono font-bold text-slate-900 block">#{order._id}</span>
                      <span className="text-[10px] text-slate-400">{new Date(order.createdAt).toLocaleString()}</span>
                    </td>

                    <td className="p-4">
                      <span className="font-bold text-slate-900 block">{order.user?.name || 'Customer'}</span>
                      <span className="text-[10px] text-slate-500">{order.shippingAddress?.villageOrCity}, {order.shippingAddress?.district}</span>
                    </td>

                    <td className="p-4 font-extrabold text-slate-900">
                      ₹{order.totalPrice}
                      <span className="text-[10px] text-emerald-600 font-medium block">{order.paymentMethod}</span>
                    </td>

                    <td className="p-4">
                      <select
                        value={order.orderStatus}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className={`text-xs font-bold px-3 py-1 rounded-xl border focus:outline-hidden cursor-pointer ${
                          order.orderStatus === 'Delivered'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : order.orderStatus === 'Cancelled'
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Packed">Packed</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>

                    <td className="p-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setDetailModalOpen(true);
                        }}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl flex items-center gap-1.5 ml-auto transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        <span>Details</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-slate-100">
          {loading ? (
            <div className="p-6 text-center text-slate-400 text-sm">Loading orders...</div>
          ) : orders.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-sm">No orders found.</div>
          ) : (
            orders.map((order) => (
              <div key={order._id} className="p-4 flex flex-col gap-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-mono font-bold text-slate-900 block">#{order._id}</span>
                    <span className="text-[10px] text-slate-400">{new Date(order.createdAt).toLocaleString()}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-slate-900 text-sm block">₹{order.totalPrice}</span>
                    <span className="text-[10px] text-emerald-600 font-medium">{order.paymentMethod}</span>
                  </div>
                </div>

                <div className="bg-slate-50 p-2 rounded-xl border border-slate-100 text-xs">
                  <span className="font-bold text-slate-900 block">{order.user?.name || 'Customer'}</span>
                  <span className="text-[10px] text-slate-500 line-clamp-1">{order.shippingAddress?.villageOrCity}, {order.shippingAddress?.district}</span>
                </div>

                <div className="flex items-center gap-2 mt-1">
                  <select
                    value={order.orderStatus}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    className={`flex-1 text-xs font-bold px-3 py-2 rounded-xl border focus:outline-hidden cursor-pointer ${
                      order.orderStatus === 'Delivered'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : order.orderStatus === 'Cancelled'
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Packed">Packed</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>

                  <button
                    onClick={() => {
                      setSelectedOrder(order);
                      setDetailModalOpen(true);
                    }}
                    className="flex-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Details</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <Modal
          isOpen={detailModalOpen}
          onClose={() => setDetailModalOpen(false)}
          title={`Order Details - #${selectedOrder._id}`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-6 text-xs">
            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div>
                <span className="font-bold text-slate-500 uppercase block text-[10px]">Customer Name</span>
                <span className="font-bold text-slate-900">{selectedOrder.user?.name}</span>
                <span className="text-slate-500 block">{selectedOrder.user?.email}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block text-[10px]">Delivery Phone</span>
                <span className="font-bold text-slate-900">{selectedOrder.shippingAddress?.phone}</span>
              </div>
            </div>

            <div>
              <span className="font-bold text-slate-700 block mb-2">Shipping Destination:</span>
              <p className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-slate-700">
                {selectedOrder.shippingAddress?.street}, {selectedOrder.shippingAddress?.villageOrCity}, {selectedOrder.shippingAddress?.district}, {selectedOrder.shippingAddress?.state} - {selectedOrder.shippingAddress?.pincode}
              </p>
            </div>

            <div>
              <span className="font-bold text-slate-700 block mb-2">Purchased Items ({selectedOrder.orderItems?.length}):</span>
              <div className="space-y-2">
                {selectedOrder.orderItems?.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-3">
                      <img src={item.image || ''} alt="" className="w-10 h-10 rounded-lg object-cover" />
                      <div>
                        <span className="font-bold text-slate-900 block">{item.name}</span>
                        <span className="text-slate-500">Qty: {item.quantity} x ₹{item.price}</span>
                      </div>
                    </div>
                    <span className="font-extrabold text-slate-900">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-100 text-sm font-bold text-slate-900">
              <span>Total Amount Paid:</span>
              <span className="text-lg text-emerald-700">₹{selectedOrder.totalPrice}</span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default OrderListPage;
