const express = require('express');
const router = express.Router();
const {
  createCoupon,
  getCoupons,
  toggleCoupon,
} = require('../controllers/couponController');

router.post('/', createCoupon);
router.get('/', getCoupons);
router.patch('/:id/toggle', toggleCoupon);

module.exports = router;
