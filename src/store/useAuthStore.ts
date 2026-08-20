import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AppUser, UserRole } from '../types';
import { DEMO_CUSTOMER, DEMO_SELLER, DEMO_PASSWORD } from '../data/demoAccounts';

/**
 * Identity lives in its OWN store, backed by sessionStorage rather than
 * localStorage. sessionStorage is isolated per browser tab (even across tabs
 * on the same origin), so opening the customer in one tab and the seller in
 * another keeps each tab logged in as a different account permanently —
 * neither login overwrites the other. Marketplace data (orders, messages,
 * designs, printers) lives in useAppStore instead, which IS shared via
 * localStorage and live-synced across tabs — that's the split that makes
 * "two tabs, two roles, one live marketplace" work.
 */
interface AuthState {
  currentUser: AppUser | null;
  isAuthenticated: boolean;
  authError: string | null;
  login: (email: string, password: string) => boolean;
  continueAsRole: (role: UserRole) => void;
  switchRole: () => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      currentUser: null,
      isAuthenticated: false,
      authError: null,
      login: (email, password) => {
        const normalized = email.trim().toLowerCase();
        const match =
          normalized === DEMO_CUSTOMER.email && password === DEMO_PASSWORD
            ? DEMO_CUSTOMER
            : normalized === DEMO_SELLER.email && password === DEMO_PASSWORD
              ? DEMO_SELLER
              : null;
        if (!match) {
          set({ authError: 'Invalid email or password. Try one of the demo accounts below.' });
          return false;
        }
        set({ currentUser: match, isAuthenticated: true, authError: null });
        return true;
      },
      continueAsRole: (role) => {
        const user = role === 'customer' ? DEMO_CUSTOMER : DEMO_SELLER;
        set({ currentUser: user, isAuthenticated: true, authError: null });
      },
      switchRole: () =>
        set((s) => ({
          currentUser: s.currentUser?.role === 'customer' ? DEMO_SELLER : DEMO_CUSTOMER,
        })),
      logout: () => set({ currentUser: null, isAuthenticated: false }),
    }),
    {
      name: 'akaar-auth',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
