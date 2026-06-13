import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute — guards routes behind authentication and optional role checks.
 *
 * Usage:
 *   <ProtectedRoute allowedRoles={['admin']}>
 *     <Outlet />
 *   </ProtectedRoute>
 *
 * Guards (from design doc section 7.3):
 *   - Not authenticated → redirect to /login
 *   - Wrong role → redirect to /login with role mismatch message
 *   - Deactivated account → redirect to /login
 *   - Already logged in on public routes → redirect to role dashboard
 */
export function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, isLoading } = useAuth();
  const location = useLocation();

  // Wait for auth state to settle
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  // Not authenticated → redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Account deactivated
  if (user && user.isActive === false) {
    return <Navigate to="/login" state={{ message: 'Your account has been deactivated.' }} replace />;
  }

  // Role mismatch
  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to="/login"
        state={{ message: 'You do not have permission to access that page.' }}
        replace
      />
    );
  }

  // Authorized — render children or nested routes
  return children || <Outlet />;
}

/**
 * PublicOnlyRoute — redirects authenticated users to their role-based dashboard.
 *
 * Usage:
 *   <PublicOnlyRoute>
 *     <LoginPage />
 *   </PublicOnlyRoute>
 */
export function PublicOnlyRoute({ children }) {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  // Already logged in → redirect to role dashboard
  if (isAuthenticated && user) {
    const dashboardMap = {
      admin: '/admin',
      student: '/student',
      company: '/company',
    };
    const redirectPath = dashboardMap[user.role] || '/';
    return <Navigate to={redirectPath} replace />;
  }

  return children || <Outlet />;
}
