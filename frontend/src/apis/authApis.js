const API_URI = 'http://localhost:5000/api/auth';

export const registerUser = async (registerForm) => {
  try {
    const res = await fetch(`${API_URI}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(registerForm),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Error registering user');
    }
    console.log(data);

    return data;
  } catch (error) {
    console.error('Register Error:', error);
    throw error;
  }
};

export const loginUser = async (loginForm) => {
  try {
    const res = await fetch(`${API_URI}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(loginForm),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Error Logging user');
    }
    console.log(data);
    return data;
  } catch (error) {
    console.error('Login Error:', error);
    throw error;
  }
};

export const getMe = async () => {
  try {
    const res = await fetch('/login', {
      method: 'GET',
      headers: {
        'Conten-Type': 'application/json',
      },
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Error getting user');
    }
    return data;
  } catch (error) {
    console.error('Getme Error:', error);
    throw error;
  }
};
