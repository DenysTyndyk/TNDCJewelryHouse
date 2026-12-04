import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import type { Role } from '../types';

export const STAFF_ROLES: Role[] = ['Manager', 'Admin'];

// UI only: the real check is require_role on the backend
function AdminRoute({ roles = STAFF_ROLES }: { roles?: Role[] }) {
  const { user, loading } = useAuth();
  if (loading) return null; // wait for /auth/refresh, otherwise an admin is bounced on page reload
  if (!user || !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}

export default AdminRoute;
