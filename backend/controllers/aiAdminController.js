const CropIssue = require('../models/CropIssue');

// @desc    Get all crop issues
// @route   GET /api/admin/ai/issues
// @access  Private/Owner
exports.getIssues = async (req, res) => {
  try {
    const issues = await CropIssue.find({}).sort({ crop: 1, issue: 1 });
    res.json({ success: true, data: issues });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Create a new crop issue
// @route   POST /api/admin/ai/issues
// @access  Private/Owner
exports.createIssue = async (req, res) => {
  try {
    const issue = await CropIssue.create(req.body);
    res.status(201).json({ success: true, data: issue });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update a crop issue
// @route   PUT /api/admin/ai/issues/:id
// @access  Private/Owner
exports.updateIssue = async (req, res) => {
  try {
    const issue = await CropIssue.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!issue) {
      return res.status(404).json({ success: false, message: 'Issue not found' });
    }
    res.json({ success: true, data: issue });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete a crop issue
// @route   DELETE /api/admin/ai/issues/:id
// @access  Private/Owner
exports.deleteIssue = async (req, res) => {
  try {
    const issue = await CropIssue.findByIdAndDelete(req.params.id);
    if (!issue) {
      return res.status(404).json({ success: false, message: 'Issue not found' });
    }
    res.json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Bulk import crop issues
// @route   POST /api/admin/ai/issues/bulk
// @access  Private/Owner
exports.bulkImportIssues = async (req, res) => {
  try {
    if (!req.body || !Array.isArray(req.body)) {
      return res.status(400).json({ success: false, message: 'Please provide an array of issues' });
    }
    
    const issues = await CropIssue.insertMany(req.body);
    res.status(201).json({ 
      success: true, 
      message: `Successfully imported ${issues.length} records.`,
      count: issues.length
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
