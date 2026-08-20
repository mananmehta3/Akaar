import { useMemo, useState } from 'react';
import { Inbox } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { findDesign } from '../../data/designs';
import JobCard from '../../components/marketplace/JobCard';
import { ACTIVE_STATUSES } from '../../lib/orders';

export default function PartnerJobs() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const designs = useAppStore((s) => s.designs);
  const printers = useAppStore((s) => s.printers);
  const orders = useAppStore((s) => s.orders);
  const acceptOrder = useAppStore((s) => s.acceptOrder);
  const declineOrder = useAppStore((s) => s.declineOrder);
  const [tab, setTab] = useState<'incoming' | 'active' | 'completed'>('incoming');

  const myOrders = useMemo(() => orders.filter((o) => o.sellerId === currentUser?.id), [orders, currentUser]);
  const myPrinters = useMemo(() => printers.filter((p) => p.sellerId === currentUser?.id), [printers, currentUser]);

  const incoming = myOrders.filter((o) => o.status === 'placed');
  const active = myOrders.filter((o) => ACTIVE_STATUSES.includes(o.status));
  const completed = myOrders.filter((o) => o.status === 'delivered');

  const list = tab === 'incoming' ? incoming : tab === 'active' ? active : completed;

  return (
    <div className="flex flex-1 flex-col pb-6">
      <header className="safe-top shrink-0 px-5 pb-2 pt-6">
        <h1 className="text-[22px] font-bold text-ink-950">Jobs</h1>
        <p className="mt-0.5 text-[13px] text-ink-500">Review requests and manage active print jobs.</p>
      </header>

      <div className="mt-3 flex shrink-0 gap-2 px-5">
        <button
          onClick={() => setTab('incoming')}
          className={`flex-1 rounded-full py-2 text-[12px] font-semibold ${
            tab === 'incoming' ? 'bg-ink-950 text-white' : 'bg-ink-100 text-ink-600'
          }`}
        >
          Incoming ({incoming.length})
        </button>
        <button
          onClick={() => setTab('active')}
          className={`flex-1 rounded-full py-2 text-[12px] font-semibold ${
            tab === 'active' ? 'bg-ink-950 text-white' : 'bg-ink-100 text-ink-600'
          }`}
        >
          Active ({active.length})
        </button>
        <button
          onClick={() => setTab('completed')}
          className={`flex-1 rounded-full py-2 text-[12px] font-semibold ${
            tab === 'completed' ? 'bg-ink-950 text-white' : 'bg-ink-100 text-ink-600'
          }`}
        >
          Done ({completed.length})
        </button>
      </div>

      <div className="mt-3 flex-1 space-y-2.5 px-5">
        {list.length === 0 && (
          <div className="flex flex-col items-center gap-2 pt-14 text-center">
            <Inbox size={30} className="text-ink-300" />
            <p className="text-[13px] text-ink-400">
              {tab === 'incoming' && 'No incoming requests right now.'}
              {tab === 'active' && 'No active jobs yet.'}
              {tab === 'completed' && 'No completed jobs yet.'}
            </p>
          </div>
        )}
        {list.map((order) => {
          const printer = myPrinters.find((p) => p.id === order.printerId);
          return (
            <JobCard
              key={order.id}
              order={order}
              design={findDesign(designs, order.designId)}
              distanceKm={printer?.distanceKm ?? 0}
              onAccept={tab === 'incoming' ? () => acceptOrder(order.id) : undefined}
              onDecline={tab === 'incoming' ? () => declineOrder(order.id) : undefined}
            />
          );
        })}
      </div>
    </div>
  );
}
