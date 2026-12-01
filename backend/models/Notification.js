const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: [
        'order',
        'payment',
        'offer',
        'wishlist',
        'cart',
        'delivery',
        'reward',
        'general',
        'Order',
        'Offer',
        'System',
        'Promotion',
      ],
      default: 'general',
    },
    image: {
      type: String,
      default: '',
    },
    redirectUrl: {
      type: String,
      default: '',
    },
    link: {
      type: String,
      default: '',
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Keep legacy (recipient/link) and new (userId/redirectUrl) fields synchronized
notificationSchema.pre('validate', function (next) {
  if (!this.userId && this.recipient) {
    this.userId = this.recipient;
  }
  if (!this.recipient && this.userId) {
    this.recipient = this.userId;
  }
  if (!this.redirectUrl && this.link) {
    this.redirectUrl = this.link;
  }
  if (!this.link && this.redirectUrl) {
    this.link = this.redirectUrl;
  }
  next();
});

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
