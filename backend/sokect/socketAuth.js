import jwt from 'jsonwebtoken';

export const socketAuth = (socket, next) => {
  try {
    const cookies = socket.handshake.headers.cookie;

    if (!cookies) {
      return next(new Error('Authentication required'));
    }

    // Find token cookie
    const tokenCookie = cookies
      .split('; ')
      .find((cookie) => cookie.startsWith('token='));

    if (!tokenCookie) {
      return next(new Error('Token not found'));
    }

    const token = decodeURIComponent(tokenCookie.substring('token='.length));

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Your JWT payload uses id, not userId
    socket.userId = decoded.id;

    next();
  } catch (error) {
    next(new Error('Invalid or expired token'));
  }
};
