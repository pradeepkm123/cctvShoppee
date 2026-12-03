const Notification = require('../models/Notification');
const User = require('../models/User');
const { sendNotification, emitNotifications } = require('../services/notificationService');

const getUserId = (req) => req.user?.userId || req.user?._id || req.user?.id;

// Get logged-in customer's notifications
exports.getNotifications = async (req, res) => {
  try {
    const userId = getUserId(req);
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const unreadOnly = req.query.unreadOnly === 'true';

    const userFilter = { $or: [{ userId }, { recipient: userId }] };
    const listFilter = unreadOnly ? { ...userFilter, isRead: false } : userFilter;

    const [notifications, unreadCount, allCount, total] = await Promise.all([
      Notification.find(listFilter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Notification.countDocuments({ ...userFilter, isRead: false }),
      Notification.countDocuments(userFilter),
      Notification.countDocuments(listFilter),
    ]);

    return res.status(200).json({
      success: true,
      notifications,
      unreadCount,
      allCount,
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      hasMore: page * limit < total,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get unread count
exports.getUnreadCount = async (req, res) => {
  try {
    const userId = getUserId(req);
    const count = await Notification.countDocuments({
      $or: [{ userId }, { recipient: userId }],
      isRead: false,
    });
    return res.status(200).json({ success: true, count });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Mark one notification as read
exports.markAsRead = async (req, res) => {
  try {
    const userId = getUserId(req);
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        $or: [{ userId }, { recipient: userId }],
      },
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    const unreadCount = await Notification.countDocuments({
      $or: [{ userId }, { recipient: userId }],
      isRead: false,
    });

    return res.status(200).json({ success: true, notification, unreadCount });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Mark all notifications as read
exports.markAllAsRead = async (req, res) => {
  try {
    const userId = getUserId(req);
    await Notification.updateMany(
      {
        $or: [{ userId }, { recipient: userId }],
        isRead: false,
      },
      { isRead: true, readAt: new Date() }
    );
    return res.status(200).json({ success: true, message: 'All notifications marked as read', unreadCount: 0 });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Delete notification belonging to logged-in customer
exports.deleteNotification = async (req, res) => {
  try {
    const userId = getUserId(req);
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      $or: [{ userId }, { recipient: userId }],
    });

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    const unreadCount = await Notification.countDocuments({
      $or: [{ userId }, { recipient: userId }],
      isRead: false,
    });

    return res.status(200).json({ success: true, message: 'Notification deleted', unreadCount });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Admin sends a notification to selected users or everyone
exports.adminSendNotification = async (req, res) => {
  try {
    const { userIds, sendToAll, title, message, type, image, redirectUrl } = req.body;

    if (!title || !message) {
      return res.status(400).json({ success: false, message: 'Title and message are required' });
    }

    let recipients;
    if (sendToAll === true) {
      recipients = await User.find({}).select('_id');
    } else {
      if (!Array.isArray(userIds) || userIds.length === 0) {
        return res.status(400).json({ success: false, message: 'Select at least one customer' });
      }
      recipients = await User.find({ _id: { $in: userIds } }).select('_id');
    }

    const notifications = recipients.map((user) => ({
      userId: user._id,
      recipient: user._id,
      title: String(title).trim(),
      message,
      type: type || 'general',
      image: image || '',
      redirectUrl: redirectUrl || '',
      link: redirectUrl || '',
    }));

    if (notifications.length > 0) {
      const created = await Notification.insertMany(notifications);
      emitNotifications(created);
    }

    return res.status(200).json({
      success: true,
      sentCount: notifications.length,
      message: 'Notifications sent successfully',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Backward-compatible helper used by orderController & adminOrderController
exports.createNotification = async (recipientId, title, message, type = 'order', link = '') => {
  try {
    if (!recipientId) return null;
    return await sendNotification({
      userId: recipientId,
      title,
      message,
      type,
      redirectUrl: link,
    });
  } catch (error) {
    console.error('Error creating notification:', error.message);
    return null;
  }
};
