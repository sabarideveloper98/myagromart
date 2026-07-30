const express = require('express');
const router = express.Router();
const {
  createRazorpayOrder,
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/create-razorpay-order', createRazorpayOrder);
router.post('/', createOrder);
router.get('/my-orders', getMyOrders);
router.get('/all', authorize('shop_owner', 'admin'), getAllOrders);
router.get('/:id', getOrderById);
router.put('/:id/status', authorize('shop_owner', 'admin'), updateOrderStatus);

module.exports = router;
