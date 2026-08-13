const mongoose = require('mongoose');

const cropIssueSchema = new mongoose.Schema({
  crop: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  issue: {
    type: String,
    required: true,
    trim: true
  },
  issueCategory: {
    type: String,
    enum: ['Disease', 'Pest', 'Nutrient Deficiency', 'Fungal', 'Bacterial', 'Viral', 'Other'],
    default: 'Other'
  },
  symptoms: [{
    type: String
  }],
  causes: [{
    type: String
  }],
  recommendedCategories: [{
    type: String
  }],
  recommendedActiveIngredients: [{
    type: String
  }],
  prevention: [{
    type: String
  }],
  explanation: {
    type: String
  }
}, { timestamps: true });

// Create text index for search functionality
cropIssueSchema.index({ symptoms: 'text', issue: 'text', explanation: 'text' });

module.exports = mongoose.model('CropIssue', cropIssueSchema);
