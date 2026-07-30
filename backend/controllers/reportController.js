const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

// @desc Get Shop Owner Dashboard Summary
// @route GET /api/reports/dashboard
const getDashboardSummary = async (req, res, next) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({ orderStatus: 'Pending' });
    const deliveredOrders = await Order.countDocuments({ orderStatus: 'Delivered' });
    const lowStockAlerts = await Product.countDocuments({ stock: { $lte: 10 } });
    const totalCustomers = await User.countDocuments({ role: 'customer' });

    // Calculate total revenue from non-cancelled orders
    const revenueData = await Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } }
    ]);

    const totalRevenue = revenueData.length > 0 ? revenueData[0].totalRevenue : 0;

    // Monthly sales aggregation for line/bar charts
    const monthlySales = await Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: {
            month: { $month: '$createdAt' },
            year: { $year: '$createdAt' }
          },
          revenue: { $sum: '$totalPrice' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedMonthlySales = monthlySales.map(item => ({
      month: `${monthNames[item._id.month - 1]} ${item._id.year}`,
      revenue: item.revenue,
      orders: item.orders
    }));

    // Top selling products
    const topProducts = await Product.find()
      .sort({ averageRating: -1, stock: 1 })
      .limit(5)
      .select('name price stock images unit averageRating numReviews');

    res.json({
      success: true,
      metrics: {
        totalProducts,
        totalOrders,
        pendingOrders,
        deliveredOrders,
        totalRevenue,
        lowStockAlerts,
        totalCustomers
      },
      monthlySales: formattedMonthlySales,
      topProducts
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get Customer List for Shop Owner
// @route GET /api/reports/customers
const getCustomerList = async (req, res, next) => {
  try {
    const customers = await User.find({ role: 'customer' })
      .select('name email phone isVerified createdAt')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: customers.length, customers });
  } catch (error) {
    next(error);
  }
};

// @desc Sales Report Summary for Export
// @route GET /api/reports/sales-report
const getSalesReport = async (req, res, next) => {
  try {
    const orders = await Order.find({ orderStatus: { $ne: 'Cancelled' } })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    const totalSales = orders.reduce((sum, o) => sum + o.totalPrice, 0);

    const report = orders.map(order => ({
      orderId: order._id,
      customerName: order.user ? order.user.name : 'Guest',
      date: order.createdAt,
      status: order.orderStatus,
      itemsCount: order.orderItems.length,
      amount: order.totalPrice
    }));

    res.json({
      success: true,
      totalOrders: orders.length,
      totalSales,
      report
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardSummary, getCustomerList, getSalesReport };
