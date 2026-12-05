import { createContext, useContext, useEffect } from 'react';

import socket from '../services/socket';
import useAuth from './AuthContext';

export const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      socket.connect();
    }

    return () => {
      socket.disconnect();
    };
  }, [isAuthenticated]);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
}

export const useSocket = () => {
  return useContext(SocketContext);
};
