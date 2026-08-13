const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Product description is required']
  },
  sku: {
    type: String,
    unique: true,
    required: true
  },
  category: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  }],
  brand: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Brand',
    required: true
  },
  fertilizerType: {
    type: String,
    enum: ['Organic', 'Chemical', 'Bio-fertilizer', 'Micronutrient', 'Soil Conditioner', 'Seeds', 'Pesticide', 'Growth Promoter', 'General'],
    default: 'General'
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: 0
  },
  discountPrice: {
    type: Number,
    min: 0,
    default: 0
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  unit: {
    type: String,
    default: '1 Kg' // e.g. 1 Kg, 500 ml, 5 L, 50 Kg
  },
  images: [{
    type: String
  }],
  isFeatured: {
    type: Boolean,
    default: false
  },
  averageRating: {
    type: Number,
    default: 0
  },
  numReviews: {
    type: Number,
    default: 0
  },
  composition: {
    type: String,
    default: ''
  },
  usageInstructions: {
    type: String,
    default: ''
  },
  suitableCrops: [{
    type: String
  }],
  cropApplicable: [{
    type: String
  }],
  problemsSolved: [{
    type: String
  }],
  activeIngredient: {
    type: String,
    default: ''
  }
}, { timestamps: true });

productSchema.index({ name: 'text', description: 'text', fertilizerType: 'text' });

module.exports = mongoose.model('Product', productSchema);
