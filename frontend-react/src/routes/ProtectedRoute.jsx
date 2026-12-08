import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from '../components/common/PageLoader';

/**
 * Requires a signed-in user. While the session is being restored we show a
 * loader instead of redirecting (prevents a login flash on deep links with
 * an invalid/expired access token but a valid refresh token).
 * Guests see the welcome gate on Home instead of being sent straight to
 * the login form. The attempted route is passed through for login to resume.
 */
export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <PageLoader label="Checking your session…" />;

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/"
        state={{ authGate: true, from: location.pathname + location.search }}
        replace
      />
    );
  }

  return <Outlet />;
}

export const PUBLIC_ONLY = 'public-only';

/** Keeps signed-in users away from /login and /signup. */
export function GuestOnlyRoute() {
  const { isAuthenticated, isLoading, isProfileComplete } = useAuth();

  if (isLoading) return <PageLoader label="Checking your session…" />;
  if (!isAuthenticated) return <Outlet />;
  return <Navigate to={isProfileComplete ? '/' : '/profile/edit'} replace />;
}

export default ProtectedRoute;
