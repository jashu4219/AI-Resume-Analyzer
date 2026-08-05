import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth.js';
import { Spinner } from './Spinner.jsx';

/**
 * Route guard for signed-in-only pages.
 *
 * Waiting on `initializing` is the critical part: on a hard refresh there is a
 * token in storage but no user in memory yet, and redirecting during that
 * window would kick a perfectly valid session out to the login page.
 *
 * This is a UX control, not a security boundary — the API enforces access on
 * every request regardless of what the client renders.
 */
export function ProtectedRoute() {
  const { isAuthenticated, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-live="polite">
        <Spinner className="h-8 w-8 text-brand-400" />
        <span className="sr-only">Checking your session</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Remember where they were headed so login can send them back.
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

/**
 * Inverse guard for /login and /signup: an already-authenticated user has no
 * reason to see them, and letting them log in twice is just confusing.
 */
export function GuestOnlyRoute() {
  const { isAuthenticated, initializing } = useAuth();

  if (initializing) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-live="polite">
        <Spinner className="h-8 w-8 text-brand-400" />
        <span className="sr-only">Checking your session</span>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
