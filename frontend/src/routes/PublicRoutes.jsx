import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../context/AuthContext';

export default function PublicRoute() {
  const { isAuthenticated, loading } = useAuth();
  console.log(isAuthenticated);

  if (loading) return <div>Loading...</div>;

  if (isAuthenticated) {
    return <Navigate to="/chat" replace />;
  }

  return <Outlet />;
}
