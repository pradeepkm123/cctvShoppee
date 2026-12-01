const Notification = require('../models/Notification');
const { getIO } = require('../config/socket');

/**
 * Create a notification in MongoDB and push it in real-time to the user's Socket.IO room.
 */
const sendNotification = async ({
  userId,
  title,
  message,
  type = 'general',
  image = '',
  redirectUrl = '',
}) => {
  if (!userId) return null;

  const targetUserId = userId._id || userId;

  const notification = await Notification.create({
    userId: targetUserId,
    recipient: targetUserId,
    title,
    message,
    type,
    image,
    redirectUrl,
    link: redirectUrl,
  });

  try {
    getIO().to(`user_${targetUserId}`).emit('newNotification', notification);
  } catch (socketErr) {
    console.warn('⚠️ [Socket Notification] Could not emit real-time notification:', socketErr.message);
  }

  return notification;
};

/**
 * Emit an array of created notifications via Socket.IO.
 */
const emitNotifications = (notifications) => {
  if (!Array.isArray(notifications) || notifications.length === 0) return;

  try {
    const io = getIO();
    notifications.forEach((notification) => {
      const targetId = notification.userId || notification.recipient;
      if (targetId) {
        io.to(`user_${targetId}`).emit('newNotification', notification);
      }
    });
  } catch (socketErr) {
    console.warn('⚠️ [Socket Notification] Bulk emit skipped:', socketErr.message);
  }
};

module.exports = {
  sendNotification,
  emitNotifications,
};
