const express = require('express');
const router = express.Router();
const {
  createCoupon,
  getCoupons,
  toggleCoupon,
  notifyCouponCustomers,
  updateCoupon,
  deleteCoupon,
} = require('../controllers/couponController');

router.post('/', createCoupon);
router.get('/', getCoupons);
router.put('/:id', updateCoupon);
router.delete('/:id', deleteCoupon);
router.patch('/:id/toggle', toggleCoupon);
router.post('/:id/notify', notifyCouponCustomers);

module.exports = router;
