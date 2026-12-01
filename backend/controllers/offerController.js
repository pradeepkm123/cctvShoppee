const mongoose = require('mongoose');
const Offer = require('../models/Offer');
const UserOffer = require('../models/UserOffer');
const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { sendNotification } = require('../services/notificationService');

const getUserId = (req) => req.user?.userId || req.user?._id || req.user?.id;

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Get users interested in a category through wishlist/cart
// Supports both Category ObjectId and category name string
async function getCategoryUsers(category) {
  let categoryFilter = null;

  if (mongoose.Types.ObjectId.isValid(category)) {
    categoryFilter = category;
  } else {
    const matchedCategory = await Category.findOne({
      name: new RegExp(`^${escapeRegex(String(category).trim())}$`, 'i'),
    }).select('_id');

    if (!matchedCategory) {
      return [];
    }
    categoryFilter = matchedCategory._id;
  }

  const products = await Product.find({ category: categoryFilter }).select('_id');
  const productIds = products.map((p) => p._id);

  if (!productIds.length) {
    return [];
  }

  return User.find({
    $or: [
      { wishlist: { $in: productIds } },
      { 'cart.product': { $in: productIds } },
    ],
  }).select('_id');
}

// ADMIN: Create personalized offer
exports.createOffer = async (req, res) => {
  try {
    const {
      title,
      description,
      code,
      discountType,
      discountValue,
      minimumOrderAmount,
      maximumDiscount,
      targetType = 'all',
      targetUsers,
      category,
      startDate,
      endDate,
      usageLimit,
      perUserLimit,
    } = req.body;

    if (
      !title ||
      !code ||
      !discountType ||
      !startDate ||
      !endDate ||
      !['percentage', 'flat'].includes(discountType)
    ) {
      return res.status(400).json({ success: false, message: 'Invalid offer details' });
    }

    const numericDiscount = Number(discountValue);
    if (!Number.isFinite(numericDiscount) || numericDiscount <= 0) {
      return res.status(400).json({ success: false, message: 'Discount value must be greater than 0' });
    }
    if (discountType === 'percentage' && numericDiscount > 100) {
      return res.status(400).json({
        success: false,
        message: `Percentage discount must be between 1 and 100. Select "Flat Amount (₹)" to give ₹${numericDiscount} off.`,
      });
    }

    if (!['all', 'specific_users', 'category'].includes(targetType)) {
      return res.status(400).json({ success: false, message: 'Invalid targetType' });
    }

    if (
      targetType === 'specific_users' &&
      (!Array.isArray(targetUsers) || targetUsers.length === 0)
    ) {
      return res.status(400).json({ success: false, message: 'Select customers for this offer' });
    }

    if (targetType === 'category' && !category) {
      return res.status(400).json({ success: false, message: 'Category is required' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({ success: false, message: 'Invalid offer dates' });
    }

    let recipients = [];

    if (targetType === 'all') {
      recipients = await User.find({}).select('_id');
    } else if (targetType === 'specific_users') {
      const uniqueIds = [...new Set(targetUsers.map(String))];
      recipients = await User.find({ _id: { $in: uniqueIds } }).select('_id');
      if (recipients.length !== uniqueIds.length) {
        return res.status(400).json({
          success: false,
          message: 'One or more selected customers do not exist',
        });
      }
    } else if (targetType === 'category') {
      recipients = await getCategoryUsers(category);
    }

    if (!recipients.length) {
      return res.status(400).json({ success: false, message: 'No matching customers found' });
    }

    const offer = await Offer.create({
      title: String(title).trim(),
      description,
      code: String(code).trim().toUpperCase(),
      discountType,
      discountValue: numericDiscount,
      minimumOrderAmount: Number(minimumOrderAmount) || 0,
      maximumDiscount: maximumDiscount ?? null,
      targetType,
      targetUsers:
        targetType === 'specific_users' ? recipients.map((user) => user._id) : [],
      category: targetType === 'category' ? String(category).trim() : undefined,
      startDate: start,
      endDate: end,
      usageLimit: usageLimit ?? null,
      perUserLimit: Number(perUserLimit) || 1,
    });

    // Assign offer to each selected customer
    const assignments = recipients.map((user) => ({
      userId: user._id,
      offerId: offer._id,
    }));

    await UserOffer.insertMany(assignments, { ordered: false });

    // Send personalized notifications to assigned customers
    await Promise.allSettled(
      recipients.map((user) =>
        sendNotification({
          userId: user._id,
          title: 'Exclusive offer for you!',
          message: `${offer.title}. Use code ${offer.code}`,
          type: 'offer',
          redirectUrl: '/offers',
        })
      )
    );

    return res.status(201).json({
      success: true,
      offer,
      assignedCount: recipients.length,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This offer code or assignment already exists',
      });
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};

// CUSTOMER: Get only my assigned offers
exports.getMyOffers = async (req, res) => {
  try {
    const userId = getUserId(req);
    const assignments = await UserOffer.find({
      userId,
      status: 'available',
    }).populate('offerId');

    const now = new Date();
    const offers = assignments.filter((item) => {
      const offer = item.offerId;
      return (
        offer &&
        offer.isActive &&
        offer.startDate <= now &&
        offer.endDate >= now &&
        (offer.usageLimit == null || offer.usedCount < offer.usageLimit) &&
        item.usageCount < offer.perUserLimit
      );
    });

    return res.status(200).json({
      success: true,
      offers,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ADMIN: Get all offers
exports.getAllOffers = async (req, res) => {
  try {
    const offers = await Offer.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, offers });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ADMIN: Activate/deactivate offer
exports.toggleOffer = async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id);
    if (!offer) {
      return res.status(404).json({ success: false, message: 'Offer not found' });
    }

    offer.isActive = !offer.isActive;
    await offer.save();

    return res.status(200).json({ success: true, offer });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ADMIN: Delete offer & assignments
exports.deleteOffer = async (req, res) => {
  try {
    const offer = await Offer.findByIdAndDelete(req.params.id);
    if (!offer) {
      return res.status(404).json({ success: false, message: 'Offer not found' });
    }

    await UserOffer.deleteMany({ offerId: offer._id });
    return res.status(200).json({
      success: true,
      message: `Offer "${offer.code}" deleted successfully`,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
