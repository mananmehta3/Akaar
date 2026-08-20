import { NavLink } from 'react-router-dom';
import { Home, Compass, Package, MessageCircle, User, LayoutGrid, Briefcase, Wallet } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { totalUnreadCount } from '../../lib/chat';

const seekerItems = [
  { to: '/', label: 'Home', icon: Home, end: true, badgeKey: null },
  { to: '/discover', label: 'Discover', icon: Compass, badgeKey: null },
  { to: '/orders', label: 'Orders', icon: Package, badgeKey: null },
  { to: '/messages', label: 'Chat', icon: MessageCircle, badgeKey: 'unread' as const },
  { to: '/profile', label: 'Profile', icon: User, badgeKey: null },
];

const partnerItems = [
  { to: '/partner', label: 'Dashboard', icon: LayoutGrid, end: true, badgeKey: null },
  { to: '/partner/jobs', label: 'Jobs', icon: Briefcase, badgeKey: 'incoming' as const },
  { to: '/partner/messages', label: 'Chat', icon: MessageCircle, badgeKey: 'unread' as const },
  { to: '/partner/earnings', label: 'Earnings', icon: Wallet, badgeKey: null },
  { to: '/partner/profile', label: 'Profile', icon: User, badgeKey: null },
];

export default function BottomNav() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const role = currentUser?.role;
  const orders = useAppStore((s) => s.orders);
  const messages = useAppStore((s) => s.messages);
  const readReceipts = useAppStore((s) => s.readReceipts);

  const items = role === 'seller' ? partnerItems : seekerItems;

  const myOrders = orders.filter((o) =>
    role === 'seller' ? o.sellerId === currentUser?.id : o.customerId === currentUser?.id
  );
  const unread = currentUser ? totalUnreadCount(messages, myOrders.map((o) => o.id), currentUser.id, readReceipts) : 0;
  const incoming = role === 'seller' ? myOrders.filter((o) => o.status === 'placed').length : 0;

  const badgeValue = { unread, incoming };

  return (
    <nav className="safe-bottom sticky bottom-0 z-40 flex shrink-0 border-t border-ink-200 bg-paper/95 backdrop-blur">
      {items.map(({ to, label, icon: Icon, end, badgeKey }) => {
        const count = badgeKey ? badgeValue[badgeKey] : 0;
        return (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `relative flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                isActive ? 'text-brand-500' : 'text-ink-400'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="relative">
                  <Icon size={22} strokeWidth={isActive ? 2.4 : 1.9} />
                  {count > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-500 px-1 text-[9px] font-bold text-white">
                      {count}
                    </span>
                  )}
                </span>
                <span>{label}</span>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}
