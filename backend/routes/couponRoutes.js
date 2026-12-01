const express = require('express');
const router = express.Router();
const {
  createCoupon,
  getCoupons,
  toggleCoupon,
  notifyCouponCustomers,
} = require('../controllers/couponController');

router.post('/', createCoupon);
router.get('/', getCoupons);
router.patch('/:id/toggle', toggleCoupon);
router.post('/:id/notify', notifyCouponCustomers);

module.exports = router;
