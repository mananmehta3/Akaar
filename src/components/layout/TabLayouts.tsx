import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';
import { useAuthStore } from '../../store/useAuthStore';

/**
 * Wraps every authenticated screen — tab roots and flow screens alike — so the
 * bottom nav is always present and fixed at the bottom of the phone frame,
 * regardless of which screen is showing. Screens with their own sticky action
 * bar (Checkout, Design Detail, etc.) offset that bar above the nav — see the
 * `bottom-20` convention used in those screens instead of `bottom-0`.
 *
 * Also stamps data-role on the root so the seller side repaints in the purple
 * accent (see index.css) — everything under this element inherits it for free.
 */
export function AppShell() {
  const role = useAuthStore((s) => s.currentUser?.role);
  return (
    <div data-role={role} className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
}
