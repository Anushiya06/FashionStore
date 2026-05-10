import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, loading } = useAuth();
  const token = localStorage.getItem('token');

  if (loading) return <div>Loading...</div>;

  if (!token) {
    return <Navigate to={requiredRole === 'seller' ? '/seller/login' : '/login'} />;
  }

  if (requiredRole && user && user.role !== requiredRole) {
    return <Navigate to="/" />;
  }

  return children;
};

export default ProtectedRoute;
