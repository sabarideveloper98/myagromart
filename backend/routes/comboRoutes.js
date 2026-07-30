const express = require('express');
const router = express.Router();
const {
  getCombos,
  getComboById,
  createCombo,
  updateCombo,
  deleteCombo
} = require('../controllers/comboController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', getCombos);
router.get('/:id', getComboById);
router.post('/', protect, authorize('shop_owner', 'admin'), upload.array('images', 5), createCombo);
router.put('/:id', protect, authorize('shop_owner', 'admin'), upload.array('images', 5), updateCombo);
router.delete('/:id', protect, authorize('shop_owner', 'admin'), deleteCombo);

module.exports = router;
