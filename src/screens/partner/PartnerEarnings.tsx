import { useMemo, useState } from 'react';
import { Wallet, PackageCheck, Percent } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { findDesign } from '../../data/designs';
import { formatINR } from '../../lib/format';
import Badge from '../../components/ui/Badge';
import { ACTIVE_STATUSES } from '../../lib/orders';
import { ORDER_STEPS, type Order } from '../../types';

const TIME_FILTERS = ['Today', 'This week', 'This month', 'Last month'] as const;
const STATUS_FILTERS = ['All', 'Completed', 'Printing', 'Pending'] as const;

function inPeriod(order: Order, period: (typeof TIME_FILTERS)[number]): boolean {
  const now = new Date();
  const d = new Date(order.createdAt);
  if (period === 'Today') return d.toDateString() === now.toDateString();
  if (period === 'This week') return now.getTime() - d.getTime() <= 7 * 24 * 60 * 60 * 1000;
  if (period === 'This month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return d.getMonth() === lastMonth.getMonth() && d.getFullYear() === lastMonth.getFullYear();
}

function matchesStatus(order: Order, filter: (typeof STATUS_FILTERS)[number]): boolean {
  if (filter === 'All') return true;
  if (filter === 'Completed') return order.status === 'delivered';
  if (filter === 'Printing') return ACTIVE_STATUSES.includes(order.status);
  return order.status === 'placed';
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function PartnerEarnings() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const designs = useAppStore((s) => s.designs);
  const printers = useAppStore((s) => s.printers);
  const orders = useAppStore((s) => s.orders);

  const [period, setPeriod] = useState<(typeof TIME_FILTERS)[number]>('This month');
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]>('All');

  const myOrders = useMemo(() => orders.filter((o) => o.sellerId === currentUser?.id), [orders, currentUser]);
  const myPrinters = useMemo(() => printers.filter((p) => p.sellerId === currentUser?.id), [printers, currentUser]);
  const avgUtilization = myPrinters.length
    ? Math.round(myPrinters.reduce((sum, p) => sum + (p.status === 'offline' ? 20 : 70), 0) / myPrinters.length)
    : 0;

  const filtered = useMemo(
    () => myOrders.filter((o) => inPeriod(o, period) && matchesStatus(o, statusFilter)),
    [myOrders, period, statusFilter]
  );

  const totalEarnings = filtered
    .filter((o) => o.status !== 'declined')
    .reduce((sum, o) => sum + o.pricing.sellerPayout, 0);

  const last7Days = useMemo(() => {
    const days: { label: string; value: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date();
      day.setDate(day.getDate() - i);
      const value = myOrders
        .filter((o) => o.status === 'delivered' && new Date(o.createdAt).toDateString() === day.toDateString())
        .reduce((sum, o) => sum + o.pricing.sellerPayout, 0);
      days.push({ label: DAY_LABELS[day.getDay()], value });
    }
    return days;
  }, [myOrders]);
  const maxDay = Math.max(1, ...last7Days.map((d) => d.value));

  const completedCount = filtered.filter((o) => o.status === 'delivered').length;

  return (
    <div className="flex flex-1 flex-col pb-8">
      <header className="safe-top shrink-0 px-5 pb-2 pt-6">
        <h1 className="text-[22px] font-bold text-ink-950">Earnings</h1>
      </header>

      <div className="mx-5 mt-3 rounded-3xl bg-ink-950 p-5">
        <p className="text-[12px] font-medium text-ink-300">{period} earnings</p>
        <p className="mt-1 text-[30px] font-bold text-white">{formatINR(totalEarnings)}</p>
        <p className="mt-1 text-[12px] text-ink-300">{avgUtilization}% average printer utilization</p>
      </div>

      <div className="mt-5 px-5">
        <p className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-ink-400">
          Earnings over the last 7 days
        </p>
        <div className="flex items-end gap-2.5 rounded-2xl border border-ink-200 bg-white p-4">
          {last7Days.map((d, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-24 w-full items-end">
                <div
                  className="w-full rounded-lg bg-brand-500"
                  style={{ height: `${Math.max(4, (d.value / maxDay) * 100)}%` }}
                />
              </div>
              <p className="text-[10px] font-medium text-ink-500">{d.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 px-5">
        <div className="rounded-2xl border border-ink-200 bg-white p-3.5">
          <PackageCheck size={16} className="text-trust-600" />
          <p className="mt-1.5 text-[16px] font-bold text-ink-950">{completedCount}</p>
          <p className="text-[11px] text-ink-500">Completed ({period.toLowerCase()})</p>
        </div>
        <div className="rounded-2xl border border-ink-200 bg-white p-3.5">
          <Wallet size={16} className="text-brand-500" />
          <p className="mt-1.5 text-[16px] font-bold text-ink-950">
            {formatINR(filtered.length ? totalEarnings / filtered.length : 0)}
          </p>
          <p className="text-[11px] text-ink-500">Avg. per job</p>
        </div>
      </div>

      <div className="mx-5 mt-5 flex items-start gap-2.5 rounded-2xl bg-ink-50 p-4">
        <Percent size={15} className="mt-0.5 shrink-0 text-ink-500" />
        <p className="text-[12px] leading-relaxed text-ink-500">
          You keep every rupee of your quoted print + machine cost — Akaar only takes its platform fee on top,
          shown separately to the customer.
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between px-5">
        <h2 className="text-[13px] font-semibold uppercase tracking-wide text-ink-400">Earnings by design</h2>
      </div>
      <div className="no-scrollbar mt-2.5 flex gap-2 overflow-x-auto px-5">
        {TIME_FILTERS.map((t) => (
          <button
            key={t}
            onClick={() => setPeriod(t)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[11.5px] font-medium ${
              period === t ? 'bg-ink-950 text-white' : 'bg-ink-100 text-ink-600'
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto px-5 pb-1">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-[11.5px] font-medium ${
              statusFilter === s ? 'border-brand-500 text-brand-600' : 'border-ink-200 text-ink-500'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="mt-3 space-y-2.5 px-5">
        {filtered.length === 0 && (
          <p className="rounded-2xl border border-dashed border-ink-200 py-8 text-center text-[12.5px] text-ink-400">
            No jobs in this period.
          </p>
        )}
        {filtered.map((o) => {
          const design = findDesign(designs, o.designId);
          const statusLabel = ORDER_STEPS.find((s) => s.key === o.status)?.label ?? o.status;
          return (
            <div key={o.id} className="rounded-2xl border border-ink-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-[14px] font-semibold text-ink-900">{design.name}</p>
                <Badge tone={o.status === 'delivered' ? 'trust' : o.status === 'declined' ? 'neutral' : 'brand'}>
                  {o.status === 'declined' ? 'Declined' : statusLabel}
                </Badge>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12px]">
                <EarnRow label="Customer Price" value={formatINR(o.pricing.customerPrice)} />
                <EarnRow label="Platform Fee" value={formatINR(o.pricing.platformFee)} />
                <EarnRow label="Seller Payout" value={formatINR(o.pricing.sellerPayout)} strong />
                <EarnRow label="Printing Cost" value={formatINR(o.pricing.estimatedSellerCost)} />
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-ink-100 pt-2">
                <span className="text-[12.5px] font-semibold text-ink-800">Profit</span>
                <span className="text-[14px] font-bold text-trust-600">{formatINR(o.pricing.estimatedProfit)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function EarnRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-ink-500">{label}</span>
      <span className={strong ? 'font-bold text-ink-900' : 'font-medium text-ink-700'}>{value}</span>
    </div>
  );
}
