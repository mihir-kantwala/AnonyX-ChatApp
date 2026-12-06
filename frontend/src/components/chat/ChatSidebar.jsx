import '../../App.css';
import { useEffect, useState } from 'react';
import {
  createConversation,
  createGroupConversation,
  getConversations,
  searchUsers,
} from '../../apis/chatApis';
import socket from '../../services/socket';
import { formatMessageTime } from '../../utils/formatMessageTime';

export default function ChatSidebar({
  selectedChat,
  onSelectChat,
  currentUser,
  onlineUsers,
  onLogout,
}) {
  const [search, setSearch] = useState('');
  const [chatList, setChatList] = useState([]);
  const [searchedList, setSearchedList] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [groupModel, setGroupModel] = useState(false);

  // gruop
  const [groupName, setGroupName] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [groupLoading, setGroupLoading] = useState(false);

  useEffect(() => {
    const fetchChatList = async () => {
      try {
        const list = await getConversations();
        console.log(list);

        setChatList(list.conversations || []);
      } catch (error) {
        console.error('Failed to fetch conversations:', error);
      }
    };

    fetchChatList();
  }, []);

  useEffect(() => {
    if (!search.trim()) {
      setSearchedList([]);
      setSearchLoading(false);
      return;
    }

    const fetchSearchList = async () => {
      try {
        setSearchLoading(true);

        const result = await searchUsers(search);

        setSearchedList(result?.users || []);
      } catch (error) {
        console.log(error);
        setSearchedList([]);
      } finally {
        setSearchLoading(false);
      }
    };

    fetchSearchList();
  }, [search]);

  useEffect(() => {
    const handleChatUpdate = async (data) => {
      console.log('NEW CHAT UPDATE RECEIVED:', data);

      const { conversationId, message } = data;

      const exists = chatList.some((chat) => chat._id === conversationId);

      if (!exists) {
        const res = await getConversations();
        setChatList(res.conversations || []);
        return;
      }

      setChatList((prev) =>
        prev
          .map((chat) =>
            chat._id === conversationId
              ? { ...chat, updatedAt: message.createdAt }
              : chat,
          )
          .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)),
      );
    };

    socket.on('new_chat_update', handleChatUpdate);

    return () => {
      socket.off('new_chat_update', handleChatUpdate);
    };
  }, [socket, chatList]);

  const handleConversation = async (user) => {
    const newConvo = await createConversation(user._id);

    const existsAlready = chatList.some(
      (chat) => chat._id === newConvo.newConversation._id,
    );
    console.log(existsAlready);

    if (!existsAlready) {
      setChatList((prev) => [...prev, newConvo.newConversation]);
      onSelectChat(newConvo.newConversation);
    } else {
      onSelectChat(newConvo.newConversation);
    }
  };

  const handleSelectUser = (user) => {
    const alreadySelected = selectedUsers.some(
      (selected) => selected._id === user._id,
    );

    if (alreadySelected) {
      setSelectedUsers((prev) =>
        prev.filter((selected) => selected._id !== user._id),
      );
    } else {
      setSelectedUsers((prev) => [...prev, user]);
    }
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      alert('Please enter group name');
      return;
    }

    if (selectedUsers.length === 0) {
      alert('Please select at least one user');
      return;
    }

    try {
      setGroupLoading(true);

      const participantIds = selectedUsers.map((user) => user._id);
      console.log(participantIds);

      const res = await createGroupConversation({
        groupName,
        participantIds: selectedUsers.map((user) => user._id),
      });

      const newGroup = res.newConversation;

      setChatList((prev) => [newGroup, ...prev]);

      onSelectChat(newGroup);

      // Reset modal
      setGroupName('');
      setSelectedUsers([]);
      setSearch('');
      setSearchedList([]);
      setGroupModel(false);
    } catch (error) {
      console.error('Group creation failed:', error);
    } finally {
      setGroupLoading(false);
    }
  };

  return (
    <aside className=" w-full md:w-80 h-full bg-[#1e1e1e] border-r border-[#303030] flex flex-col justify-between text-white">
      <div>
        {/* Header */}
        <div className=" p-5 ">
          <h1 className="text-3xl font-bold">
            Anony<span className="text-red-500">X</span>
          </h1>
        </div>
        <p className="border-b mx-4 border-[#424242]"></p>

        {/* Search */}
        <div className="p-4 relative  ">
          <input
            type="text"
            name="search"
            value={search}
            autoComplete="off"
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users..."
            className="cardShadow w-full px-4 py-3 bg-[#303030] border-3  border-[#444] rounded-xl outline-none text-sm text-white placeholder:text-[#777] focus:border-red-500 transition"
          />

          {/* Search Dropdown */}
          {search.trim() && (
            <div className="absolute left-4 right-4 mt-2 bg-[#292929] border border-[#444] rounded-xl shadow-xl z-50 overflow-hidden">
              {searchLoading ? (
                <p className="p-4 text-sm text-gray-400">Searching...</p>
              ) : searchedList.length > 0 ? (
                searchedList.map((user) => (
                  <button
                    key={user._id}
                    className="w-full flex items-center gap-3 p-3 hover:bg-[#383838] transition text-left"
                    onClick={() => {
                      handleConversation(user);
                      setSearch('');
                    }}
                  >
                    {/* Avatar */}
                    <div className="w-10 h-10 rounded-full bg-[#383838] border border-[#555] flex items-center justify-center text-red-400 font-bold">
                      {user.username?.[0]?.toUpperCase() || '?'}
                    </div>

                    {/* Username */}
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-white truncate">
                        {user.username}
                      </h3>
                      <p className="text-xs text-gray-500">
                        Start a conversation
                      </p>
                    </div>
                  </button>
                ))
              ) : (
                <p className="p-4 text-sm text-gray-400">No users found.</p>
              )}
            </div>
          )}
        </div>

        {/* Chat List */}
        <div className="px-4">
          {chatList.map((chat) => {
            const isGroup = chat.isGroup;

            const otherUser = !isGroup
              ? chat.participants.find(
                  (participant) => participant._id !== currentUser._id,
                )
              : null;
            const displayName = chat.isGroup
              ? chat.groupName
              : otherUser?.username || 'Unknown User';

            const isOnline = isGroup
              ? false
              : onlineUsers.includes(
                  chat.participants
                    ?.find(
                      (p) => p._id.toString() !== currentUser?._id?.toString(),
                    )
                    ?._id?.toString(),
                );

            return (
              <button
                key={chat._id}
                onClick={() => onSelectChat(chat)}
                className={`cursor-pointer w-full p-3 mb-1 flex items-center gap-3 text-left rounded-xl  transition-colors   ${
                  selectedChat?._id === chat._id
                    ? 'bg-[#303030] border-[#f00] sideChatButtonInnerShadow border-r-5 '
                    : 'border-transparent hover:bg-[#292929]'
                }`}
              >
                {/* Avatar */}
                {/* <div className="w-12 h-12 shrink-0 rounded-full bg-[#383838] flex items-center justify-center font-bold text-red-400 text-xl">
                  {isGroup ? '👥' : displayName?.[0]?.toUpperCase() || '?'}
                </div> */}

                <div className="relative shrink-0">
                  <div className="w-12 h-12 border-3 border-[#555]  rounded-full bg-[#383838] flex items-center justify-center font-bold text-red-400 text-xl">
                    {isGroup ? '👥' : displayName?.[0]?.toUpperCase() || '?'}
                  </div>

                  {!isGroup && isOnline && (
                    <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-[3px] border-[#383838] rounded-full" />
                  )}
                </div>

                {/* Chat Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-sm truncate">
                      {displayName}
                    </h3>

                    <span className="text-xs text-gray-400 shrink-0">
                      {formatMessageTime(chat.createdAt)}
                    </span>
                  </div>

                  {/* Last Message */}
                  <p className="text-sm text-gray-400 truncate max-w-40 ">
                    {!chat.lastMessage ? (
                      'No messages yet'
                    ) : (
                      <>
                        {chat.lastMessage.sender?._id === currentUser?._id
                          ? 'You'
                          : chat.lastMessage.sender?.username || 'Unknown'}
                        : {chat.lastMessage.text}
                      </>
                    )}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-3 p-4">
        {/* Create Group */}
        <div className="cardShadow">
          <button
            onClick={() => setGroupModel(true)}
            className="w-full cursor-pointer bg-red-500 hover:bg-red-600 rounded-xl py-3 text-sm font-semibold transition"
          >
            + Create Group
          </button>

          {groupModel && (
            <div className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-4">
              <div className="bg-[#242424] border border-[#444] rounded-2xl w-full max-w-md p-5">
                {/* Header */}
                <div className="flex justify-between items-center mb-5">
                  <h2 className="text-xl font-bold">Create Group</h2>

                  <button
                    onClick={() => {
                      setGroupModel(false);
                      setGroupName('');
                      setSelectedUsers([]);
                      setSearch('');
                      setSearchedList([]);
                    }}
                    className="text-gray-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                {/* Group Name */}
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Enter group name..."
                  className="w-full px-4 py-3 bg-[#191919] border-3 border-[#444] rounded-xl outline-none focus:border-red-500 mb-4"
                />

                {/* Search Users */}
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search users..."
                  className="w-full px-4 py-3 bg-[#191919] border-3 border-[#444] rounded-xl outline-none focus:border-red-500"
                />

                {/* Search Results */}
                {search.trim() && (
                  <div className="mt-2 max-h-40 overflow-y-auto bg-[#191919] rounded-xl">
                    {searchLoading ? (
                      <p className="p-3 text-sm text-gray-400">Searching...</p>
                    ) : searchedList.length > 0 ? (
                      searchedList.map((user) => {
                        const isSelected = selectedUsers.some(
                          (item) => item._id === user._id,
                        );

                        return (
                          <button
                            key={user._id}
                            onClick={() => handleSelectUser(user)}
                            className="w-full flex items-center justify-between p-3 hover:bg-[#333] text-left"
                          >
                            <span className="text-sm">{user.username}</span>

                            <span
                              className={
                                isSelected ? 'text-green-400' : 'text-gray-500'
                              }
                            >
                              {isSelected ? '✓ Selected' : '+ Add'}
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <p className="p-3 text-sm text-gray-400">
                        No users found
                      </p>
                    )}
                  </div>
                )}

                {/* Selected Users */}
                <div className="mt-4">
                  <p className="text-xs text-gray-400 mb-2">
                    SELECTED MEMBERS ({selectedUsers.length})
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {selectedUsers.map((user) => (
                      <button
                        key={user._id}
                        onClick={() => handleSelectUser(user)}
                        className="bg-[#383838] border border-[#555] px-3 py-2 rounded-full text-sm flex items-center gap-2"
                      >
                        {user.username}
                        <span className="text-red-400">×</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Create Button */}
                <button
                  onClick={handleCreateGroup}
                  disabled={groupLoading}
                  className="w-full mt-6 bg-red-500 hover:bg-red-600 disabled:opacity-50 rounded-xl py-3 font-semibold"
                >
                  {groupLoading ? 'Creating...' : 'Create Group'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Logged-in User */}
        <div className="p-4  bg-[#111111] rounded-2xl cardShadow flex items-center gap-3">
          <div className="w-11 h-11 shrink-0 rounded-full bg-[#383838] border-3 border-[#555] flex items-center justify-center font-bold text-red-400 text-lg">
            {currentUser?.username?.[0]?.toUpperCase() || 'U'}
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm text-white truncate">
              {currentUser?.username || 'User'}
            </h3>
            <p className="text-xs text-green-500 flex items-center gap-1 mt-1">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
              Online
            </p>
          </div>

          <button
            onClick={onLogout}
            className="cursor-pointer text-sm font-semibold text-red-400 hover:text-white border border-red-500/30 hover:bg-red-600 px-3 py-2 rounded-lg transition"
          >
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
}
