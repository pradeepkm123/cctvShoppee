const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');

let io;

const init = (server) => {
  const allowedOrigin = process.env.FRONTEND_URL || process.env.CLIENT_URL || '*';

  io = socketIo(server, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || allowedOrigin === '*') {
          return callback(null, true);
        }
        const allowedList = allowedOrigin.split(',').map((o) => o.trim());
        if (allowedList.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, true);
      },
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      credentials: true,
    },
  });

  // Authenticate customer sockets via JWT when token is provided
  io.use((socket, next) => {
    try {
      const authToken =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace('Bearer ', '');

      if (!authToken) {
        // Allow legacy unauthenticated chat sockets without assigning a user room
        return next();
      }

      const decoded = jwt.verify(authToken, process.env.JWT_SECRET);
      const userId = decoded.userId || decoded._id || decoded.id;
      if (!userId) {
        return next(new Error('Invalid token'));
      }

      socket.userId = String(userId);
      return next();
    } catch (error) {
      return next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    if (socket.userId) {
      const userRoom = `user_${socket.userId}`;
      socket.join(userRoom);
      console.log(`🟢 [Socket Connected] Customer ${socket.userId} joined room ${userRoom}`);
    } else {
      console.log(`🟢 [Socket Connected] Guest/Chat ID: ${socket.id}`);
    }

    // Chat room handlers (preserved for existing ChatModal & AdminChat)
    socket.on('joinChat', (chatId) => {
      if (chatId) {
        socket.join(chatId);
        console.log(`👥 [Room Join] Socket ${socket.id} joined chat room: ${chatId}`);
      } else {
        console.warn(`⚠️ [Room Join] Missing chatId from socket ${socket.id}`);
      }
    });

    socket.on('sendMessage', (message) => {
      if (!message?.chatId) {
        console.warn(`⚠️ [Socket Message] No chatId in message from ${socket.id}`);
        return;
      }

      console.log(`📨 [Socket Message] From ${socket.id} → Chat ${message.chatId}`);
      io.to(message.chatId).emit('receiveMessage', message);
      io.emit('newMessage', message);
    });

    socket.on('deleteMessage', (data) => {
      if (!data?.chatId || !data?.messageId) {
        console.warn('⚠️ [Socket Delete] Missing data:', data);
        return;
      }
      console.log(`🗑️ [Message Deleted] ${data.messageId} from chat ${data.chatId}`);
      io.to(data.chatId).emit('messageDeleted', { messageId: data.messageId });
    });

    socket.on('typing', ({ chatId, sender }) => {
      if (chatId && sender) {
        socket.to(chatId).emit('userTyping', { chatId, sender });
      }
    });

    socket.on('disconnect', (reason) => {
      if (socket.userId) {
        console.log(`🔴 [Socket Disconnected] Customer ${socket.userId} — Reason: ${reason}`);
      } else {
        console.log(`🔴 [Socket Disconnected] ${socket.id} — Reason: ${reason}`);
      }
    });
  });

  console.log('✅ Socket.IO initialized successfully');
  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('❌ Socket.IO not initialized! Did you forget socket.init(server)?');
  }
  return io;
};

module.exports = {
  init,
  initializeSocket: init,
  getIO,
};
