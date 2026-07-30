const mongoose = require('mongoose');

const comboSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Combo pack name is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Combo description is required']
  },
  products: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    quantity: {
      type: Number,
      default: 1
    }
  }],
  originalPrice: {
    type: Number,
    required: true
  },
  comboPrice: {
    type: Number,
    required: true
  },
  savingsPercentage: {
    type: Number,
    default: 0
  },
  stock: {
    type: Number,
    default: 10
  },
  images: [{
    type: String
  }],
  isFeatured: {
    type: Boolean,
    default: true
  },
  targetCrop: {
    type: String,
    default: 'All Crops'
  }
}, { timestamps: true });

module.exports = mongoose.model('Combo', comboSchema);
