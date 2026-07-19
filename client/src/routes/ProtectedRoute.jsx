/**
 * routes/ProtectedRoute.jsx — gate around private pages.
 *
 * Wraps children with an auth check:
 *   - While the auth context is bootstrapping, show a spinner (avoids a
 *     "flash of login page" for logged-in users on refresh).
 *   - If there's no user after bootstrap, redirect to /login and remember
 *     where they were trying to go (state.from) so we can send them back
 *     after login.
 */

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        Loading…
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
