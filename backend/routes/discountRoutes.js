const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const {
  createDiscount,
  getDiscounts,
  toggleDiscount,
} = require('../controllers/discountController');

router.post('/', auth, adminAuth, createDiscount);
router.get('/', auth, adminAuth, getDiscounts);
router.patch('/:id/toggle', auth, adminAuth, toggleDiscount);

module.exports = router;
