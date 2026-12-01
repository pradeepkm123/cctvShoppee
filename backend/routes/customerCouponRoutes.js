const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  validateAndCalculateCoupon,
  getAvailableCouponsForUser,
} = require('../services/couponService');

// POST /api/coupons/validate
router.post('/validate', auth, async (req, res) => {
  try {
    const userId = req.user?.userId || req.user?._id || req.user?.id;
    const { code, orderSubtotal } = req.body;

    const result = await validateAndCalculateCoupon({
      code,
      userId,
      orderSubtotal,
    });

    return res.status(200).json({
      success: true,
      message: `Coupon "${result.code}" applied! You saved ₹${result.discountAmount}`,
      ...result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || 'Invalid coupon code',
    });
  }
});

// GET /api/coupons/available
router.get('/available', auth, async (req, res) => {
  try {
    const userId = req.user?.userId || req.user?._id || req.user?.id;
    const coupons = await getAvailableCouponsForUser(userId);
    return res.status(200).json({
      success: true,
      coupons,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to load available coupons',
    });
  }
});

module.exports = router;
