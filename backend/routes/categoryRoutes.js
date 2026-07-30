const express = require('express');
const router = express.Router();
const { getCategories, createCategory, updateCategory, deleteCategory } = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getCategories);
router.post('/', protect, authorize('shop_owner', 'admin'), createCategory);
router.put('/:id', protect, authorize('shop_owner', 'admin'), updateCategory);
router.delete('/:id', protect, authorize('shop_owner', 'admin'), deleteCategory);

module.exports = router;
