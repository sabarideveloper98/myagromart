const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Combo = require('../models/Combo');
const Payment = require('../models/Payment');
const StockHistory = require('../models/StockHistory');
const Razorpay = require('razorpay');
const crypto = require('crypto');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// @desc Create Razorpay Order
// @route POST /api/orders/create-razorpay-order
const createRazorpayOrder = async (req, res, next) => {
  try {
    const { amount } = req.body; // Amount in INR

    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid order amount' });
    }

    const options = {
      amount: Math.round(amount * 100), // Amount in paise
      currency: 'INR',
      receipt: `receipt_${Date.now()}`
    };

    const razorpayOrder = await razorpay.orders.create(options);

    res.json({
      success: true,
      razorpayOrder: {
        id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        key: process.env.RAZORPAY_KEY_ID
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc Confirm Order & Verify Payment Signature
// @route POST /api/orders
const createOrder = async (req, res, next) => {
  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice
    } = req.body;

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ success: false, message: 'No order items provided' });
    }

    // Verify Razorpay payment signature if online payment
    if (paymentMethod === 'Razorpay') {
      const generatedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');

      if (generatedSignature !== razorpaySignature) {
        return res.status(400).json({ success: false, message: 'Payment signature verification failed!' });
      }
    }

    const order = new Order({
      user: req.user._id,
      orderItems,
      shippingAddress,
      paymentMethod: paymentMethod || 'Razorpay',
      paymentResult: {
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
        status: 'Paid',
        paidAt: new Date()
      },
      itemsPrice,
      taxPrice: taxPrice || 0,
      shippingPrice: shippingPrice || 0,
      totalPrice,
      orderStatus: 'Confirmed',
      trackingTimeline: [
        {
          status: 'Pending',
          message: 'Order placed by customer',
          timestamp: new Date()
        },
        {
          status: 'Confirmed',
          message: 'Payment received & order confirmed',
          timestamp: new Date()
        }
      ]
    });

    const createdOrder = await order.save();

    // Log Razorpay Payment Transaction
    if (razorpayPaymentId) {
      await Payment.create({
        user: req.user._id,
        order: createdOrder._id,
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
        amount: totalPrice,
        status: 'captured'
      });
    }

    // Deduct stock for ordered products & combos
    for (const item of orderItems) {
      if (item.itemType === 'Product' && item.product) {
        const prod = await Product.findById(item.product);
        if (prod) {
          const prevStock = prod.stock;
          prod.stock = Math.max(0, prod.stock - item.quantity);
          await prod.save();

          await StockHistory.create({
            product: prod._id,
            previousStock: prevStock,
            newStock: prod.stock,
            changeQuantity: -item.quantity,
            type: 'Order Deduction',
            updatedBy: req.user._id,
            notes: `Order #${createdOrder._id} stock deduction`
          });
        }
      } else if (item.itemType === 'Combo' && item.combo) {
        const combo = await Combo.findById(item.combo);
        if (combo) {
          combo.stock = Math.max(0, combo.stock - item.quantity);
          await combo.save();
        }
      }
    }

    // Clear Customer Cart
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], totalAmount: 0 });

    res.status(201).json({ success: true, order: createdOrder });
  } catch (error) {
    next(error);
  }
};

// @desc Get logged in user orders
// @route GET /api/orders/my-orders
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

// @desc Get order details by ID
// @route GET /api/orders/:id
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email phone');
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Check authorization: customer can view their own, shop_owner/admin can view any
    if (req.user.role === 'customer' && order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc Get all orders (Shop Owner / Admin)
// @route GET /api/orders
const getAllOrders = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    let query = {};

    if (status) {
      query.orderStatus = status;
    }

    const orders = await Order.find(query)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

// @desc Update order status (Shop Owner / Admin)
// @route PUT /api/orders/:id/status
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, message } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.orderStatus = status;

    const timelineMsgMap = {
      Confirmed: 'Order confirmed by AgroMart team',
      Packed: 'Product packed and ready for dispatch',
      Shipped: 'Package dispatched via courier service',
      Delivered: 'Package successfully delivered to customer',
      Cancelled: 'Order cancelled by store/customer'
    };

    order.trackingTimeline.push({
      status,
      message: message || timelineMsgMap[status] || `Status updated to ${status}`,
      timestamp: new Date()
    });

    await order.save();

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRazorpayOrder,
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus
};
