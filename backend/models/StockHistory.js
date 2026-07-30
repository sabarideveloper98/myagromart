const mongoose = require('mongoose');

const stockHistorySchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  previousStock: {
    type: Number,
    required: true
  },
  newStock: {
    type: Number,
    required: true
  },
  changeQuantity: {
    type: Number,
    required: true
  },
  type: {
    type: String,
    enum: ['Manual Adjustment', 'Order Deduction', 'Stock Restock', 'Initial Stock'],
    default: 'Manual Adjustment'
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  notes: {
    type: String,
    default: ''
  }
}, { timestamps: true });

module.exports = mongoose.model('StockHistory', stockHistorySchema);
