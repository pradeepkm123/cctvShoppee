const Discount = require('../models/Discount');

exports.createDiscount = async (req, res) => {
  try {
    const {
      name,
      discountType,
      discountValue,
      targetType,
      productIds,
      category,
      startDate,
      endDate,
    } = req.body;

    if (!name || !discountType || !targetType || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Required discount fields are missing',
      });
    }

    if (!['percentage', 'flat'].includes(discountType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid discount type',
      });
    }

    if (!['product', 'category'].includes(targetType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid target type',
      });
    }

    const value = Number(discountValue);
    if (
      !Number.isFinite(value) ||
      value <= 0 ||
      (discountType === 'percentage' && value > 100)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid discount value',
      });
    }

    if (
      targetType === 'product' &&
      (!Array.isArray(productIds) || productIds.length === 0)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Select at least one product for product-level discount',
      });
    }

    if (targetType === 'category' && !category) {
      return res.status(400).json({
        success: false,
        message: 'Category is required for category-level discount',
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({
        success: false,
        message: 'Invalid discount dates',
      });
    }

    const discount = await Discount.create({
      name: String(name).trim(),
      discountType,
      discountValue: value,
      targetType,
      productIds: targetType === 'product' ? productIds : [],
      category: targetType === 'category' ? String(category).trim() : undefined,
      startDate: start,
      endDate: end,
    });

    return res.status(201).json({
      success: true,
      message: 'Discount created successfully',
      discount,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getDiscounts = async (req, res) => {
  try {
    const discounts = await Discount.find()
      .populate('productIds', 'name newPrice image')
      .sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      discounts,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.toggleDiscount = async (req, res) => {
  try {
    const discount = await Discount.findById(req.params.id);
    if (!discount) {
      return res.status(404).json({
        success: false,
        message: 'Discount not found',
      });
    }

    discount.isActive = !discount.isActive;
    await discount.save();

    return res.status(200).json({
      success: true,
      discount,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
