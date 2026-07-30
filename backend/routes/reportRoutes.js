const express = require('express');
const router = express.Router();
const { getDashboardSummary, getCustomerList, getSalesReport } = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('shop_owner', 'admin'));

router.get('/dashboard', getDashboardSummary);
router.get('/customers', getCustomerList);
router.get('/sales-report', getSalesReport);

module.exports = router;
