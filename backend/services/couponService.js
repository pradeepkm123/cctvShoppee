const Coupon = require('../models/Coupon');
const Offer = require('../models/Offer');
const UserOffer = require('../models/UserOffer');
const Order = require('../models/Order');

/**
 * Validate a coupon or personalized offer for a specific user & order amount,
 * and calculate the exact discount server-side.
 */
async function validateAndCalculateCoupon({ code, userId, orderSubtotal }) {
  const normalizedCode = String(code || '').trim().toUpperCase();
  if (!normalizedCode) {
    throw new Error('Coupon code is required');
  }

  const numericSubtotal = Number(orderSubtotal);
  if (!Number.isFinite(numericSubtotal) || numericSubtotal <= 0) {
    throw new Error('Order amount must be greater than 0 to apply a coupon');
  }

  // Look up in Coupon collection first, then fall back to Offer collection
  const [couponDoc, offerDoc] = await Promise.all([
    Coupon.findOne({ code: normalizedCode }),
    Offer.findOne({ code: normalizedCode }),
  ]);

  const promo = couponDoc || offerDoc;
  if (!promo) {
    throw new Error(`Invalid coupon code "${normalizedCode}"`);
  }

  if (!promo.isActive) {
    throw new Error(`Coupon "${normalizedCode}" is currently inactive`);
  }

  const now = new Date();
  if (promo.startDate && now < new Date(promo.startDate)) {
    const startFormatted = new Date(promo.startDate).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });
    throw new Error(`Coupon "${normalizedCode}" is not active yet (starts ${startFormatted} IST)`);
  }
  if (promo.endDate && now > new Date(promo.endDate)) {
    throw new Error(`Coupon "${normalizedCode}" has expired`);
  }

  // Verify user-level targeting authorization
  if (couponDoc) {
    if (
      couponDoc.customerTargetType === 'specific_users' &&
      !(couponDoc.targetUsers || []).some((id) => String(id) === String(userId))
    ) {
      throw new Error(`Coupon "${normalizedCode}" is not valid for your account`);
    }
  } else if (offerDoc) {
    if (offerDoc.targetType !== 'all') {
      const userOffer = await UserOffer.findOne({
        userId,
        offerId: offerDoc._id,
      });
      const inTargetUsers = (offerDoc.targetUsers || []).some(
        (id) => String(id) === String(userId)
      );
      if (!userOffer && !inTargetUsers) {
        throw new Error(`Offer "${normalizedCode}" is not assigned to your account`);
      }
      if (userOffer && userOffer.status !== 'available') {
        throw new Error(`Offer "${normalizedCode}" has already been used or expired`);
      }
    }
  }

  // Global usage limit check
  if (promo.usageLimit != null && promo.usedCount >= promo.usageLimit) {
    throw new Error(`Coupon "${normalizedCode}" usage limit has been reached`);
  }

  // Per-user usage limit check (paid or active non-cancelled orders)
  const perUserLimit = Number(promo.perUserLimit || 1);
  const userUsedCount = await Order.countDocuments({
    userId,
    couponCode: normalizedCode,
    status: { $ne: 'Cancelled' },
    $or: [{ paymentStatus: 'Paid' }, { paymentMethod: 'COD' }],
  });

  if (userUsedCount >= perUserLimit) {
    throw new Error(
      `You have already used coupon "${normalizedCode}" the maximum number of times`
    );
  }

  // Minimum order amount check
  const minAmount = Number(promo.minimumOrderAmount || 0);
  if (numericSubtotal < minAmount) {
    throw new Error(
      `Minimum order amount of ₹${minAmount} is required to use "${normalizedCode}"`
    );
  }

  // Calculate discount strictly server-side
  let discountAmount = 0;
  if (promo.discountType === 'percentage') {
    discountAmount = (numericSubtotal * Number(promo.discountValue)) / 100;
    if (promo.maximumDiscount != null && Number(promo.maximumDiscount) > 0) {
      discountAmount = Math.min(discountAmount, Number(promo.maximumDiscount));
    }
  } else {
    discountAmount = Number(promo.discountValue);
  }

  // Round to 2 decimals & cap so total never goes below ₹1
  discountAmount = Math.round(discountAmount * 100) / 100;
  discountAmount = Math.min(discountAmount, Math.max(0, numericSubtotal - 1));

  return {
    valid: true,
    code: normalizedCode,
    discountType: promo.discountType,
    discountValue: promo.discountValue,
    minimumOrderAmount: minAmount,
    maximumDiscount: promo.maximumDiscount || null,
    discountAmount,
    description: promo.description || promo.title || '',
    source: couponDoc ? 'coupon' : 'offer',
  };
}

/**
 * List coupons and offers currently available for the logged-in customer.
 */
async function getAvailableCouponsForUser(userId) {
  const now = new Date();

  const [coupons, userOffers] = await Promise.all([
    Coupon.find({
      isActive: true,
      $and: [
        { $or: [{ startDate: null }, { startDate: { $lte: now } }] },
        { $or: [{ endDate: null }, { endDate: { $gte: now } }] },
        {
          $or: [
            { customerTargetType: 'all' },
            { customerTargetType: { $exists: false } },
            { targetUsers: userId },
          ],
        },
      ],
    }).sort({ createdAt: -1 }),
    UserOffer.find({ userId, status: 'available' }).populate('offerId'),
  ]);

  const byCode = new Map();

  for (const c of coupons) {
    if (c.usageLimit != null && c.usedCount >= c.usageLimit) continue;
    byCode.set(c.code, {
      code: c.code,
      title: c.description || c.code,
      discountType: c.discountType,
      discountValue: c.discountValue,
      minimumOrderAmount: c.minimumOrderAmount || 0,
      maximumDiscount: c.maximumDiscount || null,
      endDate: c.endDate,
    });
  }

  for (const uo of userOffers) {
    const o = uo.offerId;
    if (
      !o ||
      !o.isActive ||
      o.startDate > now ||
      o.endDate < now ||
      (o.usageLimit != null && o.usedCount >= o.usageLimit) ||
      uo.usageCount >= o.perUserLimit
    ) {
      continue;
    }
    if (!byCode.has(o.code)) {
      byCode.set(o.code, {
        code: o.code,
        title: o.title || o.description || o.code,
        discountType: o.discountType,
        discountValue: o.discountValue,
        minimumOrderAmount: o.minimumOrderAmount || 0,
        maximumDiscount: o.maximumDiscount || null,
        endDate: o.endDate,
      });
    }
  }

  return Array.from(byCode.values());
}

/**
 * Mark coupon / offer usage once payment or COD order is confirmed.
 */
async function recordCouponUsage({ code, userId, orderId }) {
  const normalizedCode = String(code || '').trim().toUpperCase();
  if (!normalizedCode) return;

  await Coupon.updateOne(
    { code: normalizedCode },
    { $inc: { usedCount: 1 } }
  );

  const offer = await Offer.findOneAndUpdate(
    { code: normalizedCode },
    { $inc: { usedCount: 1 } },
    { new: true }
  );

  if (offer && userId) {
    const userOffer = await UserOffer.findOne({ userId, offerId: offer._id });
    if (userOffer) {
      userOffer.usageCount = (userOffer.usageCount || 0) + 1;
      userOffer.usedAt = new Date();
      if (orderId) userOffer.orderId = orderId;
      if (userOffer.usageCount >= (offer.perUserLimit || 1)) {
        userOffer.status = 'used';
      }
      await userOffer.save();
    }
  }
}

module.exports = {
  validateAndCalculateCoupon,
  getAvailableCouponsForUser,
  recordCouponUsage,
};
