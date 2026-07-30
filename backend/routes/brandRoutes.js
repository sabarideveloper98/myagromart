const express = require('express');
const router = express.Router();
const { getBrands, createBrand, updateBrand, deleteBrand } = require('../controllers/brandController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getBrands);
router.post('/', protect, authorize('shop_owner', 'admin'), createBrand);
router.put('/:id', protect, authorize('shop_owner', 'admin'), updateBrand);
router.delete('/:id', protect, authorize('shop_owner', 'admin'), deleteBrand);

module.exports = router;
