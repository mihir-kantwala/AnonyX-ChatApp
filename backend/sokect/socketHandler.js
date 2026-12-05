import { Server } from 'socket.io';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import { socketAuth } from './socketAuth.js';

export const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: 'http://localhost:5173',
      credentials: true,
    },
  });

  // Authenticate before connection
  io.use(socketAuth);

  const onlineUsers = new Map();

  io.on('connection', (socket) => {
    console.log('Authenticated user:', socket.userId);
    const userId = socket.userId.toString();

    let userSockets = onlineUsers.get(userId);

    if (!userSockets) {
      userSockets = new Set();
      onlineUsers.set(userId, userSockets);
    }

    userSockets.add(socket.id);

    // Notify connected clients only on first connection
    if (userSockets.size === 1) {
      io.emit('user_status', {
        userId,
        status: 'online',
      });
    }

    console.log('Online users:', [...onlineUsers.keys()]);

    socket.on('get_conversation_online_status', async (conversationId) => {
      try {
        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: socket.userId,
        });

        if (!conversation) return;

        const onlineParticipantIds = conversation.participants
          .map((id) => id.toString())
          .filter((id) => onlineUsers.has(id));

        socket.emit('conversation_online_status', {
          conversationId,
          onlineUsers: onlineParticipantIds,
        });
      } catch (error) {
        console.log('Online status error:', error);
      }
    });

    // Join personal room automatically
    socket.join(`user_${socket.userId}`);

    // Join conversation
    socket.on('join_conversation', async (conversationId) => {
      try {
        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: socket.userId,
        });

        if (!conversation) {
          return socket.emit('socket_error', {
            message: 'You are not a member of this conversation',
          });
        }

        socket.join(`conversation_${conversationId}`);

        console.log('Conversation joined:', conversationId);
      } catch (error) {
        console.log('Join conversation error:', error);
      }
    });

    // Leave conversation
    socket.on('leave_conversation', (conversationId) => {
      socket.leave(`conversation_${conversationId}`);
    });

    // User starts typing ======= new
    socket.on('typing', ({ conversationId }) => {
      const roomId = `conversation_${conversationId}`;

      // Check whether user joined this conversation
      if (!socket.rooms.has(roomId)) return;

      socket.to(roomId).emit('user_typing', {
        conversationId,
        userId: socket.userId.toString(),
      });
    });

    // User stops typing
    socket.on('stop_typing', ({ conversationId }) => {
      const roomId = `conversation_${conversationId}`;

      if (!socket.rooms.has(roomId)) return;

      socket.to(roomId).emit('user_stopped_typing', {
        conversationId,
        userId: socket.userId.toString(),
      });
    });

    // Send message
    socket.on('send_message', async (data) => {
      try {
        const { conversationId, text } = data;

        if (!text?.trim()) return;

        // Verify conversation membership
        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: socket.userId,
        });

        if (!conversation) {
          return socket.emit('socket_error', {
            message: 'Conversation not found or access denied',
          });
        }

        // Save message using authenticated user ID
        const message = await Message.create({
          conversationId,
          sender: socket.userId,
          text: text.trim(),
        });

        await message.populate('sender', 'username');

        // Update conversation
        conversation.lastMessage = message._id;
        conversation.updatedAt = new Date();

        await conversation.save();

        // Send message to conversation members
        io.to(`conversation_${conversationId}`).emit(
          'receive_message',
          message,
        );

        // Update other members' sidebars
        conversation.participants.forEach((memberId) => {
          if (memberId.toString() !== socket.userId.toString()) {
            io.to(`user_${memberId}`).emit('new_chat_update', {
              conversationId,
              message,
              updatedAt: conversation.updatedAt,
            });
          }
        });
      } catch (error) {
        console.log('Message error:', error);
      }
    });

    socket.on('disconnect', () => {
      const userId = socket.userId.toString();

      const userSockets = onlineUsers.get(userId);

      if (userSockets) {
        userSockets.delete(socket.id);

        // Offline only when the last connection closes
        if (userSockets.size === 0) {
          onlineUsers.delete(userId);

          io.emit('user_status', {
            userId,
            status: 'offline',
          });
        }
      }

      console.log('User disconnected:', userId);
    });
  });

  return io;
};
