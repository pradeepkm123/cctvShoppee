const Coupon = require('../models/Coupon');
const Discount = require('../models/Discount');
const Offer = require('../models/Offer');
const UserOffer = require('../models/UserOffer');
const Notification = require('../models/Notification');
const User = require('../models/User');

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/admin/marketing/summary
exports.getMarketingSummary = async (req, res) => {
  try {
    const [
      totalDiscounts,
      activeDiscounts,
      totalCoupons,
      activeCoupons,
      totalOffers,
      activeOffers,
      totalAssignments,
      usedOffers,
      totalNotifications,
      unreadNotifications,
      recentOffers,
      recentCoupons,
    ] = await Promise.all([
      Discount.countDocuments(),
      Discount.countDocuments({ isActive: true }),
      Coupon.countDocuments(),
      Coupon.countDocuments({ isActive: true }),
      Offer.countDocuments(),
      Offer.countDocuments({ isActive: true }),
      UserOffer.countDocuments(),
      UserOffer.countDocuments({ status: 'used' }),
      Notification.countDocuments(),
      Notification.countDocuments({ isRead: false }),
      Offer.find().sort({ createdAt: -1 }).limit(10),
      Coupon.find().sort({ createdAt: -1 }).limit(10),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalDiscounts,
        activeDiscounts,
        totalCoupons,
        activeCoupons,
        totalOffers,
        activeOffers,
        totalAssignments,
        usedOffers,
        totalNotifications,
        unreadNotifications,
        readRate:
          totalNotifications > 0
            ? Math.round(((totalNotifications - unreadNotifications) / totalNotifications) * 100)
            : 0,
      },
      recentOffers,
      recentCoupons,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/marketing/customers?search=
exports.getCustomersForTargeting = async (req, res) => {
  try {
    const search = (req.query.search || '').trim();
    const filter = {};

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { mobileNo: regex }];
    }

    const customers = await User.find(filter)
      .select('_id name email mobileNo role createdAt')
      .sort({ createdAt: -1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      customers,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
