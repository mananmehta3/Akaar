import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import type { UserRole } from '../../types';

export function RequireAuth() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

/** Keeps a customer from ever landing on seller screens (and vice versa). */
export function RequireRole({ role }: { role: UserRole }) {
  const currentUser = useAuthStore((s) => s.currentUser);
  if (currentUser?.role !== role) {
    return <Navigate to={role === 'customer' ? '/partner' : '/'} replace />;
  }
  return <Outlet />;
}
