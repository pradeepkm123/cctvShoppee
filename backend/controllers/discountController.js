const Discount = require('../models/Discount');
const User = require('../models/User');
const { sendNotification } = require('../services/notificationService');

async function dispatchDiscountNotifications(discount) {
  let recipients = [];
  if (discount.customerTargetType === 'specific_users' && discount.targetUsers?.length) {
    recipients = discount.targetUsers.map((u) => u._id || u);
  } else {
    const allUsers = await User.find({}).select('_id');
    recipients = allUsers.map((u) => u._id);
  }

  if (!recipients.length) return 0;

  const discountLabel =
    discount.discountType === 'percentage'
      ? `${discount.discountValue}% OFF`
      : `₹${discount.discountValue} OFF`;

  const targetLabel =
    discount.targetType === 'category' && discount.category
      ? `on ${discount.category}`
      : 'on selected CCTV products';

  let redirectUrl = '/product';
  if (discount.targetType === 'product' && discount.productIds?.length === 1) {
    const prodId = discount.productIds[0]._id || discount.productIds[0];
    redirectUrl = `/product/${prodId}`;
  } else if (discount.targetType === 'category' && discount.category) {
    redirectUrl = `/product?category=${encodeURIComponent(discount.category)}`;
  }

  const results = await Promise.allSettled(
    recipients.map((userId) =>
      sendNotification({
        userId,
        title: `${discount.name} (${discountLabel})`,
        message: `Special discount just for you: get ${discountLabel} ${targetLabel} until ${new Date(
          discount.endDate
        ).toLocaleDateString()}.`,
        type: 'offer',
        redirectUrl,
      })
    )
  );

  return results.filter((r) => r.status === 'fulfilled').length;
}

exports.createDiscount = async (req, res) => {
  try {
    const {
      name,
      discountType,
      discountValue,
      targetType,
      productIds,
      category,
      customerTargetType = 'all',
      targetUsers = [],
      notifyCustomers = true,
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

    if (!['all', 'specific_users'].includes(customerTargetType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid customer target type',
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

    let validTargetUserIds = [];
    if (customerTargetType === 'specific_users') {
      if (!Array.isArray(targetUsers) || targetUsers.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Select at least one customer for this discount',
        });
      }
      const uniqueIds = [...new Set(targetUsers.map(String))];
      const matchedUsers = await User.find({ _id: { $in: uniqueIds } }).select('_id');
      if (matchedUsers.length !== uniqueIds.length) {
        return res.status(400).json({
          success: false,
          message: 'One or more selected customers do not exist',
        });
      }
      validTargetUserIds = matchedUsers.map((u) => u._id);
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
      customerTargetType,
      targetUsers: validTargetUserIds,
      startDate: start,
      endDate: end,
    });

    let notifiedCount = 0;
    if (notifyCustomers !== false) {
      notifiedCount = await dispatchDiscountNotifications(discount);
    }

    return res.status(201).json({
      success: true,
      message: 'Discount created successfully',
      discount,
      notifiedCount,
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
      .populate('targetUsers', 'name email mobileNo')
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

exports.notifyDiscountCustomers = async (req, res) => {
  try {
    const discount = await Discount.findById(req.params.id);
    if (!discount) {
      return res.status(404).json({
        success: false,
        message: 'Discount not found',
      });
    }

    const notifiedCount = await dispatchDiscountNotifications(discount);
    return res.status(200).json({
      success: true,
      notifiedCount,
      message: `Notification sent to ${notifiedCount} customer(s)`,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateDiscount = async (req, res) => {
  try {
    const {
      name,
      discountType,
      discountValue,
      targetType,
      productIds = [],
      category,
      customerTargetType = 'all',
      targetUsers = [],
      startDate,
      endDate,
    } = req.body;

    const existing = await Discount.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Discount not found' });
    }

    const value = Number(discountValue);
    if (!Number.isFinite(value) || value <= 0) {
      return res.status(400).json({ success: false, message: 'Discount value must be greater than 0' });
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
      return res.status(400).json({ success: false, message: 'Invalid discount dates' });
    }

    existing.name = String(name).trim();
    existing.discountType = discountType;
    existing.discountValue = value;
    existing.targetType = targetType;
    existing.productIds = targetType === 'product' ? productIds : [];
    existing.category = targetType === 'category' ? String(category || '').trim() : undefined;
    existing.customerTargetType = customerTargetType;
    existing.targetUsers = customerTargetType === 'specific_users' ? targetUsers : [];
    existing.startDate = start;
    existing.endDate = end;

    await existing.save();

    return res.status(200).json({
      success: true,
      message: 'Discount updated successfully',
      discount: existing,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteDiscount = async (req, res) => {
  try {
    const discount = await Discount.findByIdAndDelete(req.params.id);
    if (!discount) {
      return res.status(404).json({ success: false, message: 'Discount not found' });
    }
    return res.status(200).json({
      success: true,
      message: `Discount "${discount.name}" deleted successfully`,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
