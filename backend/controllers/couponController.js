const Coupon = require('../models/Coupon');

exports.createCoupon = async (req, res) => {
  try {
    const {
      code,
      description,
      discountType,
      discountValue,
      minimumOrderAmount,
      maximumDiscount,
      usageLimit,
      perUserLimit,
      startDate,
      endDate,
    } = req.body;

    if (!code || !discountType || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Required fields are missing',
      });
    }

    if (!['percentage', 'flat'].includes(discountType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid discount type',
      });
    }

    const value = Number(discountValue);
    if (!Number.isFinite(value) || value <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Discount value must be greater than 0',
      });
    }
    if (discountType === 'percentage' && value > 100) {
      return res.status(400).json({
        success: false,
        message: `Percentage discount must be between 1 and 100. Select "Flat Amount (₹)" to give ₹${value} off.`,
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({
        success: false,
        message: 'Invalid coupon dates',
      });
    }

    const coupon = await Coupon.create({
      code: String(code).trim().toUpperCase(),
      description,
      discountType,
      discountValue: value,
      minimumOrderAmount: Number(minimumOrderAmount || 0),
      maximumDiscount:
        maximumDiscount == null || maximumDiscount === ''
          ? null
          : Number(maximumDiscount),
      usageLimit:
        usageLimit == null || usageLimit === '' ? null : Number(usageLimit),
      perUserLimit: Number(perUserLimit || 1),
      startDate: start,
      endDate: end,
    });

    return res.status(201).json({
      success: true,
      message: 'Coupon created successfully',
      coupon,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Coupon code already exists',
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      coupons,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.toggleCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found',
      });
    }

    coupon.isActive = !coupon.isActive;
    await coupon.save();

    return res.status(200).json({
      success: true,
      coupon,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
