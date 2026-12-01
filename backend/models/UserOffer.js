const mongoose = require('mongoose');

const userOfferSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    offerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Offer',
      required: true,
    },
    status: {
      type: String,
      enum: ['available', 'used', 'expired'],
      default: 'available',
    },
    usedAt: {
      type: Date,
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
    },
    usageCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

userOfferSchema.index({ userId: 1, offerId: 1 }, { unique: true });

module.exports = mongoose.model('UserOffer', userOfferSchema);
