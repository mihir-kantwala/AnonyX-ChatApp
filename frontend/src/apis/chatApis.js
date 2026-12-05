const API_URL = 'http://localhost:5000/api';

const request = async (url, options = {}) => {
  const res = await fetch(`${API_URL}${url}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong');
  }
  // console.log(data);

  return data;
};

// Search users
export const searchUsers = (username) => {
  return request(`/user/search?username=${username}`);
};

// Get all conversations
export const getConversations = () => {
  return request('/conversations');
};

// Create or find conversation
export const createConversation = (receiverId) => {
  return request('/conversations', {
    method: 'POST',
    body: JSON.stringify({ receiverId }),
  });
};

// Create group conversation
export const createGroupConversation = (data) => {
  console.log(data);

  return request('/conversations/group', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

// Get messages
export const getMessages = (conversationId) => {
  return request(`/message/${conversationId}`);
};
