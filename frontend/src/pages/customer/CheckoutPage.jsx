import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { clearCartState } from '../../redux/slices/cartSlice';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/common/Modal';
import {
  MapPin,
  Plus,
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  Lock,
  Loader2,
  Sparkles
} from 'lucide-react';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { addToast } = useToast();
  const { cart } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [loading, setLoading] = useState(true);
  const [processingPayment, setProcessingPayment] = useState(false);

  // Add Address Modal state
  const [addAddressModalOpen, setAddAddressModalOpen] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    villageOrCity: '',
    district: '',
    state: '',
    pincode: '',
    isDefault: true
  });

  const fetchAddresses = async () => {
    try {
      const response = await api.get('/addresses');
      if (response.data.success) {
        setAddresses(response.data.addresses);
        const defaultAddr = response.data.addresses.find((a) => a.isDefault);
        if (defaultAddr) {
          setSelectedAddressId(defaultAddr._id);
        } else if (response.data.addresses.length > 0) {
          setSelectedAddressId(response.data.addresses[0]._id);
        }
      }
    } catch (error) {
      console.error('Error fetching addresses:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/addresses', newAddress);
      if (response.data.success) {
        addToast('Delivery address added!', 'success');
        setAddAddressModalOpen(false);
        await fetchAddresses();
        setSelectedAddressId(response.data.address._id);
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to add address', 'error');
    }
  };

  const items = cart?.items || [];
  const totalAmount = cart?.totalAmount || 0;
  const shippingFee = totalAmount > 999 || totalAmount === 0 ? 0 : 99;
  const grandTotal = totalAmount + shippingFee;

  const handlePayWithRazorpay = async () => {
    if (!selectedAddressId) {
      addToast('Please select or add a delivery address', 'error');
      return;
    }

    const selectedAddr = addresses.find((a) => a._id === selectedAddressId);
    if (!selectedAddr) {
      addToast('Selected address invalid', 'error');
      return;
    }

    setProcessingPayment(true);

    try {
      // 1. Create Razorpay order on backend
      const rzpOrderRes = await api.post('/orders/create-razorpay-order', {
        amount: grandTotal
      });

      if (!rzpOrderRes.data.success) {
        throw new Error('Failed to create Razorpay order');
      }

      const { id: razorpayOrderId, amount, currency, key } = rzpOrderRes.data.razorpayOrder;

      // 2. Format order items for backend
      const formattedItems = items.map((item) => {
        const isCombo = item.itemType === 'Combo' || !!item.combo;
        const pObj = isCombo ? item.combo : item.product;
        return {
          name: pObj?.name || 'Agri Product',
          quantity: item.quantity,
          price: item.price,
          image: pObj?.images?.[0] || '',
          itemType: isCombo ? 'Combo' : 'Product',
          product: !isCombo ? pObj?._id : undefined,
          combo: isCombo ? pObj?._id : undefined
        };
      });

      // 3. Configure Razorpay Modal Options
      const options = {
        key: key,
        amount: amount,
        currency: currency,
        name: 'AgroMart Store',
        description: 'Agricultural Product & Combo Sales Payment',
        image: '/leaf.svg',
        order_id: razorpayOrderId,
        handler: async function (response) {
          try {
            // Send payment details to backend for signature verification & order saving
            const orderPayload = {
              orderItems: formattedItems,
              shippingAddress: {
                fullName: selectedAddr.fullName,
                phone: selectedAddr.phone,
                street: selectedAddr.street,
                villageOrCity: selectedAddr.villageOrCity,
                district: selectedAddr.district,
                state: selectedAddr.state,
                pincode: selectedAddr.pincode
              },
              paymentMethod: 'Razorpay',
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              itemsPrice: totalAmount,
              shippingPrice: shippingFee,
              totalPrice: grandTotal
            };

            const confirmRes = await api.post('/orders', orderPayload);
            if (confirmRes.data.success) {
              dispatch(clearCartState());
              addToast('Payment successful! Order confirmed.', 'success');
              navigate(`/order-success/${confirmRes.data.order._id}`);
            }
          } catch (err) {
            console.error('Order verification error:', err);
            addToast(err.response?.data?.message || 'Payment verification failed', 'error');
          } finally {
            setProcessingPayment(false);
          }
        },
        prefill: {
          name: selectedAddr.fullName,
          email: user?.email || '',
          contact: selectedAddr.phone
        },
        theme: {
          color: '#059669' // Emerald Green theme
        },
        modal: {
          ondismiss: function () {
            setProcessingPayment(false);
            addToast('Payment popup closed', 'info');
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        setProcessingPayment(false);
        addToast(`Payment Failed: ${response.error.description}`, 'error');
      });
      rzp.open();
    } catch (error) {
      console.error('Checkout error:', error);
      addToast(error.response?.data?.message || 'Checkout failed', 'error');
      setProcessingPayment(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-3xl font-extrabold text-slate-900">Secure Checkout</h1>
        <p className="text-xs text-slate-500 mt-1">Select delivery address and pay securely via Razorpay</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Address Selection */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-600" />
                <span>1. Select Delivery Address</span>
              </h2>
              <button
                onClick={() => setAddAddressModalOpen(true)}
                className="text-xs font-bold text-emerald-600 hover:bg-emerald-50 px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Add New Address
              </button>
            </div>

            {loading ? (
              <p className="text-xs text-slate-400">Loading addresses...</p>
            ) : addresses.length === 0 ? (
              <div className="p-6 text-center border-2 border-dashed border-slate-200 rounded-2xl space-y-3">
                <p className="text-xs text-slate-500">No saved addresses found.</p>
                <button
                  onClick={() => setAddAddressModalOpen(true)}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
                >
                  Add Delivery Address
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr._id}
                    onClick={() => setSelectedAddressId(addr._id)}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                      selectedAddressId === addr._id
                        ? 'border-emerald-600 bg-emerald-50/40 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-900">{addr.fullName}</span>
                      {addr.isDefault && (
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md">
                          DEFAULT
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 leading-snug">
                      {addr.street}, {addr.villageOrCity}, {addr.district}, {addr.state} - {addr.pincode}
                    </p>
                    <p className="text-xs text-slate-500 font-medium mt-2">Phone: {addr.phone}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Payment Method Banner */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-600" />
              <span>2. Payment Method</span>
            </h2>
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                  RZP
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Razorpay Payment Gateway</h4>
                  <p className="text-xs text-slate-500">Supports UPI, Google Pay, PhonePe, Cards, Netbanking</p>
                </div>
              </div>
              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            </div>
          </div>
        </div>

        {/* Order Summary & Pay Action */}
        <div className="lg:col-span-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6 sticky top-24">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">Final Total</h2>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Items ({items.length})</span>
                <span className="font-semibold text-slate-900">₹{totalAmount}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping Fee</span>
                <span className="font-semibold text-slate-900">
                  {shippingFee === 0 ? <span className="text-emerald-600 font-bold">FREE</span> : `₹${shippingFee}`}
                </span>
              </div>
              <div className="border-t border-slate-100 pt-3 flex justify-between text-sm font-bold text-slate-900">
                <span>Amount to Pay</span>
                <span className="text-xl font-extrabold text-emerald-700">₹{grandTotal}</span>
              </div>
            </div>

            <button
              onClick={handlePayWithRazorpay}
              disabled={processingPayment || items.length === 0}
              className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm rounded-2xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              {processingPayment ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Processing Razorpay...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Pay ₹{grandTotal} Now</span>
                </>
              )}
            </button>

            <div className="pt-2 text-[11px] text-slate-400 space-y-1">
              <p className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>HMAC SHA256 Signature Encrypted Payment</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Add Address */}
      <Modal
        isOpen={addAddressModalOpen}
        onClose={() => setAddAddressModalOpen(false)}
        title="Add New Delivery Address"
      >
        <form onSubmit={handleAddAddress} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Full Name</label>
              <input
                type="text"
                required
                value={newAddress.fullName}
                onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Phone Number</label>
              <input
                type="text"
                required
                value={newAddress.phone}
                onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Street Address / House No.</label>
            <input
              type="text"
              required
              value={newAddress.street}
              onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Village / City</label>
              <input
                type="text"
                required
                value={newAddress.villageOrCity}
                onChange={(e) => setNewAddress({ ...newAddress, villageOrCity: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">District</label>
              <input
                type="text"
                required
                value={newAddress.district}
                onChange={(e) => setNewAddress({ ...newAddress, district: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">State</label>
              <input
                type="text"
                required
                value={newAddress.state}
                onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">PIN Code</label>
              <input
                type="text"
                required
                value={newAddress.pincode}
                onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setAddAddressModalOpen(false)}
              className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl font-bold bg-emerald-600 text-white hover:bg-emerald-700"
            >
              Save Address
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CheckoutPage;
