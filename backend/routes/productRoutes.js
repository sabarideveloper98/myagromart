const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
  getAllSymptoms
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', getProducts);
router.get('/low-stock', protect, authorize('shop_owner', 'admin'), getLowStockProducts);
router.get('/symptoms', getAllSymptoms);
router.get('/:id', getProductById);

router.post('/', protect, authorize('shop_owner', 'admin'), upload.array('images', 5), createProduct);
router.put('/:id', protect, authorize('shop_owner', 'admin'), upload.array('images', 5), updateProduct);
router.delete('/:id', protect, authorize('shop_owner', 'admin'), deleteProduct);

module.exports = router;
