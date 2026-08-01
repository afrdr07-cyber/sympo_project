import { Navigate, useLocation } from 'react-router-dom';
import { getRoleHomePath } from '../lib/auth';
import { useAuthContext } from '../lib/AuthProvider';
import type { UserRole } from '../lib/types';

interface RoleRouteProps {
  roles: UserRole[];
  children: React.ReactNode;
}

export default function RoleRoute({ roles, children }: RoleRouteProps) {
  const { user, loading } = useAuthContext();
  const location = useLocation();

  const isAuthorized = !!user && roles.includes(user.role);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading secure access...</div>;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isAuthorized) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  return <>{children}</>;
}
