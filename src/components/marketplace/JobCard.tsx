import { MapPin, Clock3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Order, Design } from '../../types';
import { formatINR, formatDuration } from '../../lib/format';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import ModelViewer from '../three/ModelViewer';

export default function JobCard({
  order,
  design,
  distanceKm,
  onAccept,
  onDecline,
}: {
  order: Order;
  design: Design;
  distanceKm: number;
  onAccept?: () => void;
  onDecline?: () => void;
}) {
  const navigate = useNavigate();
  const { pricing, configuration } = order;

  return (
    <div className="rounded-2xl border border-ink-200 bg-white p-3.5">
      <div className="flex items-start gap-3">
        <ModelViewer
          geometryUrl={design.geometryUrl}
          color={configuration.color}
          interactive={false}
          autoRotate
          className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-ink-100"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-semibold text-ink-900">{design.name}</p>
          <p className="text-[11.5px] text-ink-500">Customer: {order.customerName}</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-ink-500">
            <Badge tone="neutral">{configuration.material}</Badge>
            <Badge tone="neutral">{configuration.quality}</Badge>
            <Badge tone="neutral">{configuration.infill}% infill</Badge>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-x-3 gap-y-1 text-[11.5px] text-ink-500">
        <span className="inline-flex items-center gap-1">
          <Clock3 size={11} /> {formatDuration(pricing.estimatedPrintHours)}
        </span>
        <span>·</span>
        <span>{pricing.estimatedGrams}g</span>
        <span>·</span>
        <span className="inline-flex items-center gap-1">
          <MapPin size={11} /> {distanceKm} km
        </span>
      </div>

      <div className="mt-3 rounded-xl bg-ink-50 p-3">
        <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-ink-400">Financials</p>
        <FinRow label="Customer pays" value={formatINR(pricing.customerPrice)} />
        <FinRow label="Platform fee" value={`− ${formatINR(pricing.platformFee)}`} />
        <FinRow label="Your payout" value={formatINR(pricing.sellerPayout)} strong />
        <FinRow label="Est. printing cost" value={`− ${formatINR(pricing.estimatedSellerCost)}`} />
        <div className="mt-1 flex items-center justify-between border-t border-ink-200 pt-1.5">
          <span className="text-[12px] font-semibold text-ink-800">Estimated profit</span>
          <span className="text-[13.5px] font-bold text-trust-600">{formatINR(pricing.estimatedProfit)}</span>
        </div>
      </div>

      {(onAccept || onDecline) ? (
        <div className="mt-3 flex gap-2">
          <Button variant="secondary" size="sm" fullWidth onClick={onDecline}>
            Decline
          </Button>
          <Button variant="primary" size="sm" fullWidth onClick={onAccept}>
            Accept Job
          </Button>
        </div>
      ) : (
        <Button
          variant="outline"
          size="sm"
          fullWidth
          className="mt-3"
          onClick={() => navigate(`/partner/jobs/${order.id}`)}
        >
          View Details
        </Button>
      )}
    </div>
  );
}

function FinRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between py-0.5">
      <span className="text-[11.5px] text-ink-500">{label}</span>
      <span className={`text-[12px] ${strong ? 'font-bold text-ink-900' : 'font-medium text-ink-700'}`}>{value}</span>
    </div>
  );
}
