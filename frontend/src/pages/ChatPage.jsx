import { useEffect, useState } from 'react';
import ChatSidebar from '../components/chat/ChatSidebar';
import ChatWindow from '../components/chat/ChatWindow';
import useAuth from '../context/AuthContext';
import socket from '../services/socket';

export default function ChatPage() {
  const [selectedChat, setSelectedChat] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  console.log(typingUsers);

  const { user, logout } = useAuth();

  useEffect(() => {
    if (!user?._id) return;

    // Connect socket
    socket.connect();

    // Connection successful
    const handleConnect = () => {
      console.log('Socket connected:', socket.id);
    };

    // Authentication failed
    const handleError = (error) => {
      console.log('Socket error:', error.message);
    };

    socket.on('connect', handleConnect);
    socket.on('connect_error', handleError);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('connect_error', handleError);

      socket.disconnect();
    };
  }, [user?._id]);

  useEffect(() => {
    const handleUserStatus = ({ userId, status }) => {
      setOnlineUsers((prev) => {
        if (status === 'online') {
          return prev.includes(userId) ? prev : [...prev, userId];
        }

        return prev.filter((id) => id !== userId);
      });
    };

    const handleConversationStatus = ({ onlineUsers }) => {
      setOnlineUsers(onlineUsers);
    };

    socket.on('user_status', handleUserStatus);

    socket.on('conversation_online_status', handleConversationStatus);

    return () => {
      socket.off('user_status', handleUserStatus);
      socket.off('conversation_online_status', handleConversationStatus);
    };
  }, []);

  useEffect(() => {
    if (!selectedChat?._id || !socket.connected) return;

    socket.emit('get_conversation_online_status', selectedChat._id);
  }, [selectedChat?._id]);

  useEffect(() => {
    if (!socket) return;

    socket.on('user_typing', ({ conversationId, userId }) => {
      if (conversationId !== selectedChat?._id) return;

      setTypingUsers((prev) => {
        if (prev.includes(userId)) return prev;

        return [...prev, userId];
      });
    });

    socket.on('user_stopped_typing', ({ conversationId, userId }) => {
      if (conversationId !== selectedChat?._id) return;

      setTypingUsers((prev) => {
        return prev.filter((id) => id !== userId);
      });
    });

    return () => {
      socket.off('user_typing');
      socket.off('user_stopped_typing');
    };
  }, [socket, selectedChat?._id]);

  return (
    <main className="h-screen flex overflow-hidden">
      <ChatSidebar
        selectedChat={selectedChat}
        onSelectChat={setSelectedChat}
        currentUser={user}
        onlineUsers={onlineUsers}
        onLogout={logout}
      />

      <ChatWindow
        selectedChat={selectedChat}
        currentUser={user}
        onlineUsers={onlineUsers}
        typingUsers={typingUsers}
      />
    </main>
  );
}
