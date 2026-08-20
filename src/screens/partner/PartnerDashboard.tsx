import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Clock3, Wallet, Gauge, PackagePlus } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { findDesign } from '../../data/designs';
import JobCard from '../../components/marketplace/JobCard';
import Button from '../../components/ui/Button';
import { formatINR } from '../../lib/format';
import { ACTIVE_STATUSES } from '../../lib/orders';
import logoMark from '../../assets/logo-mark.png';

export default function PartnerDashboard() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const designs = useAppStore((s) => s.designs);
  const printers = useAppStore((s) => s.printers);
  const orders = useAppStore((s) => s.orders);
  const acceptOrder = useAppStore((s) => s.acceptOrder);
  const declineOrder = useAppStore((s) => s.declineOrder);

  const myPrinters = useMemo(() => printers.filter((p) => p.sellerId === currentUser?.id), [printers, currentUser]);
  const myOrders = useMemo(() => orders.filter((o) => o.sellerId === currentUser?.id), [orders, currentUser]);

  const incoming = myOrders.filter((o) => o.status === 'placed');
  const active = myOrders.filter((o) => ACTIVE_STATUSES.includes(o.status));

  const now = new Date();
  const thisMonthEarnings = myOrders
    .filter((o) => {
      const d = new Date(o.createdAt);
      return o.status === 'delivered' && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((sum, o) => sum + o.pricing.sellerPayout, 0);
  const pendingEarnings = active.reduce((sum, o) => sum + o.pricing.sellerPayout, 0);
  const completedJobs = myPrinters.reduce((sum, p) => sum + p.completedPrints, 0);
  const utilization = Math.min(95, 55 + active.length * 10);

  return (
    <div className="flex flex-1 flex-col pb-8">
      <header className="safe-top shrink-0 px-5 pb-2 pt-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink-50">
              <img src={logoMark} alt="" className="h-6 w-6 object-contain" />
            </div>
            <div className="leading-tight">
              <span className="block text-[16px] font-bold tracking-tight text-ink-950">Akaar</span>
              <span className="block text-[10px] font-medium text-ink-400">Seller</span>
            </div>
          </div>
          <span className="rounded-full bg-brand-50 px-3 py-1.5 text-[11px] font-semibold text-brand-700">
            Printer Partner
          </span>
        </div>
        <p className="mt-4 text-[12.5px] font-medium text-ink-500">Good morning,</p>
        <h1 className="text-[22px] font-bold text-ink-950">{currentUser?.name.split(' ')[0]}</h1>
        <p className="mt-0.5 text-[13px] text-ink-500">Here&rsquo;s how your printing business is performing.</p>
      </header>

      {incoming.length > 0 && (
        <button
          onClick={() => navigate('/partner/jobs')}
          className="mx-5 mt-3 flex items-center gap-2 rounded-2xl bg-brand-500 px-4 py-3 text-left active:scale-[0.99]"
        >
          <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-white" />
          <span className="text-[13.5px] font-semibold text-white">
            {incoming.length} New Print Request{incoming.length > 1 ? 's' : ''}
          </span>
        </button>
      )}

      <div className="mt-3 grid grid-cols-2 gap-3 px-5">
        <StatCard icon={Wallet} label="This Month's Earnings" value={formatINR(thisMonthEarnings)} />
        <StatCard icon={Clock3} label="Pending Earnings" value={formatINR(pendingEarnings)} />
        <StatCard icon={Briefcase} label="Completed Jobs" value={`${completedJobs}`} />
        <StatCard icon={Gauge} label="Printer Utilization" value={`${utilization}%`} />
      </div>

      <div className="mt-6 flex items-center justify-between px-5">
        <h2 className="text-[13px] font-semibold uppercase tracking-wide text-ink-400">New print requests</h2>
        <button onClick={() => navigate('/partner/jobs')} className="text-[12px] font-medium text-brand-500">
          See all
        </button>
      </div>
      <div className="mt-2.5 space-y-2.5 px-5">
        {incoming.length === 0 && (
          <p className="rounded-2xl border border-dashed border-ink-200 py-6 text-center text-[12.5px] text-ink-400">
            No new requests right now.
          </p>
        )}
        {incoming.slice(0, 2).map((order) => {
          const printer = myPrinters.find((p) => p.id === order.printerId);
          return (
            <JobCard
              key={order.id}
              order={order}
              design={findDesign(designs, order.designId)}
              distanceKm={printer?.distanceKm ?? 0}
              onAccept={() => acceptOrder(order.id)}
              onDecline={() => declineOrder(order.id)}
            />
          );
        })}
      </div>

      <div className="mt-6 flex items-center justify-between px-5">
        <h2 className="text-[13px] font-semibold uppercase tracking-wide text-ink-400">My printers</h2>
        <button onClick={() => navigate('/partner/printers')} className="text-[12px] font-medium text-brand-500">
          Manage
        </button>
      </div>
      <div className="mt-2.5 space-y-2.5 px-5">
        {myPrinters.map((p) => (
          <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-ink-200 bg-white p-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink-50 text-ink-600">
              <PackagePlus size={17} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-semibold text-ink-900">{p.model}</p>
              <p className="text-[11.5px] text-ink-500">
                {p.type} · ₹{p.machineRate}/hr
              </p>
            </div>
            <StatusPill status={p.status} />
          </div>
        ))}
        <Button variant="outline" fullWidth size="sm" onClick={() => navigate('/partner/register')}>
          + Add another printer
        </Button>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: typeof Briefcase; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-ink-200 bg-white p-3.5">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-brand-500">
        <Icon size={15} />
      </div>
      <p className="mt-2 text-[17px] font-bold text-ink-950">{value}</p>
      <p className="text-[11px] text-ink-500">{label}</p>
    </div>
  );
}

export function StatusPill({ status }: { status: 'available' | 'printing' | 'offline' }) {
  const map = {
    available: { label: 'Available', cls: 'bg-trust-50 text-trust-700' },
    printing: { label: 'Printing', cls: 'bg-brand-50 text-brand-600' },
    offline: { label: 'Offline', cls: 'bg-ink-100 text-ink-500' },
  }[status];
  return <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${map.cls}`}>{map.label}</span>;
}
