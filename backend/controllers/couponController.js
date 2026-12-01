const Coupon = require('../models/Coupon');
const Offer = require('../models/Offer');
const UserOffer = require('../models/UserOffer');
const User = require('../models/User');
const { sendNotification } = require('../services/notificationService');

async function dispatchCouponNotifications(coupon) {
  let recipients = [];
  if (coupon.customerTargetType === 'specific_users' && coupon.targetUsers?.length) {
    recipients = coupon.targetUsers.map((u) => u._id || u);
  } else {
    const allUsers = await User.find({}).select('_id');
    recipients = allUsers.map((u) => u._id);
  }

  if (!recipients.length) return 0;

  const discountLabel =
    coupon.discountType === 'percentage'
      ? `${coupon.discountValue}% OFF`
      : `₹${coupon.discountValue} OFF`;

  const results = await Promise.allSettled(
    recipients.map((userId) =>
      sendNotification({
        userId,
        title: `New Coupon Unlocked: ${coupon.code}`,
        message: `Use code ${coupon.code} for ${discountLabel}${
          coupon.minimumOrderAmount ? ` on orders above ₹${coupon.minimumOrderAmount}` : ''
        }. Valid until ${new Date(coupon.endDate).toLocaleDateString()}.`,
        type: 'offer',
        redirectUrl: '/offers',
      })
    )
  );

  return results.filter((r) => r.status === 'fulfilled').length;
}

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
      customerTargetType = 'all',
      targetUsers = [],
      notifyCustomers = true,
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

    let validTargetUserIds = [];
    if (customerTargetType === 'specific_users') {
      if (!Array.isArray(targetUsers) || targetUsers.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Select at least one customer for this coupon',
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
        message: 'Invalid coupon dates',
      });
    }

    const normalizedCode = String(code).trim().toUpperCase();

    const coupon = await Coupon.create({
      code: normalizedCode,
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
      customerTargetType,
      targetUsers: validTargetUserIds,
      startDate: start,
      endDate: end,
    });

    // Also sync to Offer + UserOffer so assigned customers see it in /offers
    try {
      const offer = await Offer.findOneAndUpdate(
        { code: normalizedCode },
        {
          title: description || `Coupon ${normalizedCode}`,
          description: description || `Exclusive coupon code ${normalizedCode}`,
          code: normalizedCode,
          discountType,
          discountValue: value,
          minimumOrderAmount: Number(minimumOrderAmount || 0),
          maximumDiscount:
            maximumDiscount == null || maximumDiscount === ''
              ? null
              : Number(maximumDiscount),
          targetType: customerTargetType === 'specific_users' ? 'specific_users' : 'all',
          targetUsers: validTargetUserIds,
          startDate: start,
          endDate: end,
          usageLimit:
            usageLimit == null || usageLimit === '' ? null : Number(usageLimit),
          perUserLimit: Number(perUserLimit || 1),
          isActive: true,
        },
        { upsert: true, new: true }
      );

      const assignUsers =
        customerTargetType === 'specific_users'
          ? validTargetUserIds
          : (await User.find({}).select('_id')).map((u) => u._id);

      if (assignUsers.length > 0) {
        const assignments = assignUsers.map((uid) => ({
          userId: uid,
          offerId: offer._id,
        }));
        await UserOffer.insertMany(assignments, { ordered: false }).catch(() => {});
      }
    } catch (syncErr) {
      console.warn('⚠️ [Coupon Offer Sync] Warning:', syncErr.message);
    }

    let notifiedCount = 0;
    if (notifyCustomers !== false) {
      notifiedCount = await dispatchCouponNotifications(coupon);
    }

    return res.status(201).json({
      success: true,
      message: 'Coupon created successfully',
      coupon,
      notifiedCount,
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
    const coupons = await Coupon.find()
      .populate('targetUsers', 'name email mobileNo')
      .sort({ createdAt: -1 });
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

exports.notifyCouponCustomers = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found',
      });
    }

    const notifiedCount = await dispatchCouponNotifications(coupon);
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

exports.updateCoupon = async (req, res) => {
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
      customerTargetType = 'all',
      targetUsers = [],
      startDate,
      endDate,
    } = req.body;

    const existing = await Coupon.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Coupon not found' });
    }

    if (!code || !discountType || !startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'Required fields are missing' });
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
      return res.status(400).json({ success: false, message: 'Invalid coupon dates' });
    }

    let validTargetUserIds = [];
    if (customerTargetType === 'specific_users') {
      if (!Array.isArray(targetUsers) || targetUsers.length === 0) {
        return res.status(400).json({ success: false, message: 'Select at least one customer' });
      }
      const uniqueIds = [...new Set(targetUsers.map(String))];
      const matchedUsers = await User.find({ _id: { $in: uniqueIds } }).select('_id');
      validTargetUserIds = matchedUsers.map((u) => u._id);
    }

    const oldCode = existing.code;
    const normalizedCode = String(code).trim().toUpperCase();

    existing.code = normalizedCode;
    existing.description = description;
    existing.discountType = discountType;
    existing.discountValue = value;
    existing.minimumOrderAmount = Number(minimumOrderAmount || 0);
    existing.maximumDiscount =
      maximumDiscount == null || maximumDiscount === '' ? null : Number(maximumDiscount);
    existing.usageLimit = usageLimit == null || usageLimit === '' ? null : Number(usageLimit);
    existing.perUserLimit = Number(perUserLimit || 1);
    existing.customerTargetType = customerTargetType;
    existing.targetUsers = validTargetUserIds;
    existing.startDate = start;
    existing.endDate = end;

    await existing.save();

    // Update synced Offer & UserOffer assignments
    try {
      const syncedOffer = await Offer.findOneAndUpdate(
        { code: oldCode },
        {
          title: description || `Coupon ${normalizedCode}`,
          description: description || `Exclusive coupon code ${normalizedCode}`,
          code: normalizedCode,
          discountType,
          discountValue: value,
          minimumOrderAmount: existing.minimumOrderAmount,
          maximumDiscount: existing.maximumDiscount,
          targetType: customerTargetType === 'specific_users' ? 'specific_users' : 'all',
          targetUsers: validTargetUserIds,
          startDate: start,
          endDate: end,
          usageLimit: existing.usageLimit,
          perUserLimit: existing.perUserLimit,
        },
        { upsert: true, new: true }
      );

      if (syncedOffer) {
        const assignUsers =
          customerTargetType === 'specific_users'
            ? validTargetUserIds
            : (await User.find({}).select('_id')).map((u) => u._id);

        await UserOffer.deleteMany({
          offerId: syncedOffer._id,
          userId: { $nin: assignUsers },
          usageCount: 0,
        });

        if (assignUsers.length > 0) {
          const assignments = assignUsers.map((uid) => ({
            userId: uid,
            offerId: syncedOffer._id,
          }));
          await UserOffer.insertMany(assignments, { ordered: false }).catch(() => {});
        }
      }
    } catch (syncErr) {
      console.warn('⚠️ [Coupon Update Sync] Warning:', syncErr.message);
    }

    return res.status(200).json({
      success: true,
      message: 'Coupon updated successfully',
      coupon: existing,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Coupon code already exists' });
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Coupon not found' });
    }

    // Clean up synced Offer & UserOffer assignments
    const syncedOffer = await Offer.findOneAndDelete({ code: coupon.code });
    if (syncedOffer) {
      await UserOffer.deleteMany({ offerId: syncedOffer._id });
    }

    return res.status(200).json({
      success: true,
      message: `Coupon "${coupon.code}" deleted successfully`,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
