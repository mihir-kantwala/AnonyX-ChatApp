import { useEffect, useRef, useState } from 'react';
import { getMessages } from '../../apis/chatApis';
import socket from '../../services/socket';

export default function ChatWindow({
  selectedChat,
  currentUser,
  onlineUsers = [],
  typingUsers = [],
}) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);

  const typingTimeOut = useRef(null);

  const handleInputChange = (e) => {
    setMessage(e.target.value);

    if (!selectedChat?._id) return;

    socket.emit('typing', {
      conversationId: selectedChat._id,
    });

    clearTimeout(typingTimeOut.current);

    typingTimeOut.current = setTimeout(() => {
      socket.emit('stop_typing', {
        conversationId: selectedChat._id,
      });
    }, 1500);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();

    if (!message.trim() || !selectedChat?._id) return;

    clearTimeout(typingTimeOut.current);

    socket.emit('stop_typing', {
      conversationId: selectedChat._id,
    });

    socket.emit('send_message', {
      conversationId: selectedChat._id,
      text: message,
    });

    setMessage('');
  };

  useEffect(() => {
    if (!selectedChat?._id) return;

    const fetachMessages = async () => {
      const msgs = await getMessages(selectedChat._id);
      setMessages(msgs.messages || []);
    };
    fetachMessages();
  }, [selectedChat]);

  useEffect(() => {
    if (!selectedChat?._id) return;

    socket.emit('join_conversation', selectedChat._id);
  }, [selectedChat?._id]);

  useEffect(() => {
    const handleReceiveMessage = (newMessage) => {
      setMessages((prev) => [...prev, newMessage]);
    };

    socket.on('receive_message', handleReceiveMessage);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
    };
  }, []);

  useEffect(() => {
    return () => {
      clearTimeout(typingTimeOut.current);
    };
  }, [selectedChat?._id]);

  if (!selectedChat) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#1e1e1e] text-white">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto  text-4xl">💬</div>

          <h2 className="text-2xl font-bold text-gray-100">
            Welcome to Anony<span className="text-red-500">X</span>
          </h2>

          <p className="text-sm text-gray-500 mt-3">
            Select a conversation to start chatting
          </p>
        </div>
      </div>
    );
  }

  // const otherUser = selectedChat?.participants.find(
  //   (participant) =>
  //     participant._id.toString() !== currentUser?._id?.toString(),
  // );
  // console.log(selectedChat);

  // const isOnline = onlineUsers.includes(otherUser?._id?.toString());

  const isGroup = selectedChat?.isGroup;

  // Find other user for one-to-one chat
  const otherUser = selectedChat?.participants.find(
    (participant) =>
      participant._id.toString() !== currentUser?._id?.toString(),
  );

  // Find online participants in group
  const onlineParticipants = selectedChat?.participants.filter(
    (participant) =>
      participant._id.toString() !== currentUser?._id?.toString() &&
      onlineUsers.includes(participant._id.toString()),
  );

  // Find users who are typing
  const typingParticipants = selectedChat?.participants.filter(
    (participant) =>
      participant._id.toString() !== currentUser?._id?.toString() &&
      typingUsers.includes(participant._id.toString()),
  );

  return (
    <section className="flex-1 flex flex-col min-w-0 bg-[#1e1e1e] text-white">
      {/* Chat Header */}
      {/* {selectedChat && otherUser && (
        <header className="h-19 px-6 bg-[#191919] border-b border-[#444] flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[#383838] border border-[#555] flex items-center justify-center font-bold text-red-400 text-lg">
            {otherUser.username[0].toUpperCase()}
          </div>

          <div>
            <h2 className="font-semibold text-gray-100">
              {otherUser.username}
            </h2>

            {typingUsers.length > 0 ? (
              <p className="text-xs text-green-500 mt-1 animate-pulse">
                Typing...
              </p>
            ) : isOnline ? (
              <p className="text-xs text-green-500 flex items-center gap-1 mt-1">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                Online
              </p>
            ) : (
              <p className="text-xs text-gray-500 mt-1">Offline</p>
            )}
          </div>
        </header>
      )} */}

      {selectedChat && (
        <header className="h-19 px-6 bg-[#191919] border-b border-[#444] flex items-center gap-3">
          {/* Avatar */}
          <div className="w-11 h-11 rounded-full bg-[#383838] border border-[#555] flex items-center justify-center font-bold text-red-400 text-lg">
            {isGroup
              ? selectedChat.groupName?.[0]?.toUpperCase() || 'G'
              : otherUser?.username?.[0]?.toUpperCase() || 'U'}
          </div>

          <div>
            {/* Chat Name */}
            <h2 className="font-semibold text-gray-100">
              {isGroup ? selectedChat.groupName : otherUser?.username}
            </h2>

            {/* GROUP CHAT STATUS */}
            {isGroup ? (
              <div className="text-xs mt-1">
                {typingParticipants.length > 0 ? (
                  <p className="text-green-500 animate-pulse">
                    {typingParticipants.map((user) => user.username).join(', ')}{' '}
                    {typingParticipants.length === 1
                      ? 'is typing...'
                      : 'are typing...'}
                  </p>
                ) : (
                  <p className="text-gray-500">
                    {onlineParticipants.length} online
                  </p>
                )}
              </div>
            ) : (
              /* ONE TO ONE CHAT STATUS */
              <div className="text-xs mt-1">
                {typingUsers.includes(otherUser?._id?.toString()) ? (
                  <p className="text-green-500 animate-pulse">Typing...</p>
                ) : onlineUsers.includes(otherUser?._id?.toString()) ? (
                  <p className="text-green-500 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                    Online
                  </p>
                ) : (
                  <p className="text-gray-500">Offline</p>
                )}
              </div>
            )}
          </div>
        </header>
      )}

      {/* Messages */}
      <div className="flex-1 justify-start overflow-y-auto p-6 space-y-4 bg-[#202020]">
        {messages.map((msg) => (
          <div
            key={msg._id}
            className={`flex ${
              msg.sender === currentUser._id ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-[70%] px-4 py-3 rounded-2xl ${
                msg.sender === currentUser._id
                  ? 'bg-red-600 text-white rounded-br-sm'
                  : 'bg-[#303030] text-gray-200 border border-[#444] rounded-bl-sm'
              }`}
            >
              <p className="text-sm wrap-break-words">{msg.text}</p>

              <p
                className={`text-[10px] text-right mt-1 ${
                  msg.sender === currentUser._id
                    ? 'text-red-200'
                    : 'text-gray-500'
                }`}
              >
                {msg.time}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Message Input */}
      <form
        onSubmit={handleSendMessage}
        className="p-4 bg-[#191919] border-t border-[#444] flex gap-3"
      >
        <input
          type="text"
          placeholder="Type a message..."
          value={message}
          onChange={handleInputChange}
          className="flex-1 bg-[#252525] border border-[#444] rounded-xl px-5 py-3 outline-none text-sm text-white placeholder:text-[#777] focus:border-red-500 focus:ring-1 focus:ring-red-500 transition"
        />

        <button
          type="submit"
          disabled={!message.trim()}
          className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition font-semibold"
        >
          Send
        </button>
      </form>
    </section>
  );
}
