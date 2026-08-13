const express = require('express');
const router = express.Router();
const { 
  getIssues, 
  createIssue, 
  updateIssue, 
  deleteIssue, 
  bulkImportIssues 
} = require('../controllers/aiAdminController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Protect all routes - require user to be logged in and be a shop_owner or admin
router.use(protect);
router.use(authorize('shop_owner', 'admin'));

router.route('/issues')
  .get(getIssues)
  .post(createIssue);

router.post('/issues/bulk', bulkImportIssues);

router.route('/issues/:id')
  .put(updateIssue)
  .delete(deleteIssue);

module.exports = router;
