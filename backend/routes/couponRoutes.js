const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const {
  createCoupon,
  getCoupons,
  toggleCoupon,
} = require('../controllers/couponController');

router.post('/', auth, adminAuth, createCoupon);
router.get('/', auth, adminAuth, getCoupons);
router.patch('/:id/toggle', auth, adminAuth, toggleCoupon);

module.exports = router;
