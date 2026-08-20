import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Clock3, MessageCircle, Wallet, Receipt, TrendingDown, TrendingUp, CreditCard, CheckCircle2 } from 'lucide-react';
import FlowHeader from '../../components/layout/FlowHeader';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import ModelViewer from '../../components/three/ModelViewer';
import { useAppStore } from '../../store/useAppStore';
import { findDesign } from '../../data/designs';
import { formatINR, formatDuration } from '../../lib/format';
import { STATUS_CHIP_LABEL } from '../../lib/orders';

const NEXT_ACTION_LABEL: Record<string, string> = {
  accepted: 'Start Printing',
  printing: 'Mark Quality Check',
  quality_check: 'Mark Dispatched',
  dispatched: 'Mark Delivered',
};

export default function JobDetail() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const designs = useAppStore((s) => s.designs);
  const order = useAppStore((s) => s.orders.find((o) => o.id === orderId));
  const acceptOrder = useAppStore((s) => s.acceptOrder);
  const declineOrder = useAppStore((s) => s.declineOrder);
  const advanceOrderStatus = useAppStore((s) => s.advanceOrderStatus);

  const design = useMemo(() => (order ? findDesign(designs, order.designId) : undefined), [order, designs]);

  if (!order || !design) {
    return (
      <div className="flex flex-1 flex-col">
        <FlowHeader title="Job" />
        <p className="p-6 text-center text-ink-500">Job not found.</p>
      </div>
    );
  }

  const { pricing, configuration } = order;
  const nextAction = NEXT_ACTION_LABEL[order.status];
  const justAccepted = order.status === 'accepted';

  return (
    <div className="flex flex-1 flex-col">
      <FlowHeader title={design.name} subtitle={`Order #${order.id}`} />

      <div className="flex-1 px-5 pb-32 pt-3">
        {justAccepted && (
          <div className="mb-4 flex flex-col items-center rounded-3xl bg-trust-50 px-5 py-5 text-center">
            <CheckCircle2 size={24} className="text-trust-600" />
            <h1 className="mt-1.5 text-[17px] font-bold text-trust-700">Order Accepted</h1>
            <p className="mt-1 text-[13px] text-trust-600">Customer: {order.customerName}</p>
            <p className="mt-0.5 text-[13px] text-trust-600">Estimated completion: {order.estimatedDeliveryLabel}</p>
          </div>
        )}

        <ModelViewer
          geometryUrl={design.geometryUrl}
          color={configuration.color}
          className="h-48 w-full overflow-hidden rounded-3xl border border-ink-200"
        />

        <div className="mt-4 flex items-center justify-between">
          <div>
            <p className="text-[16px] font-bold text-ink-950">{design.name}</p>
            <p className="text-[12.5px] text-ink-500">Customer: {order.customerName}</p>
          </div>
          <Badge tone={order.status === 'delivered' ? 'trust' : order.status === 'placed' ? 'brand' : 'neutral'}>
            {STATUS_CHIP_LABEL[order.status]}
          </Badge>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <Badge tone="neutral">{configuration.material}</Badge>
          <Badge tone="neutral">{configuration.quality}</Badge>
          <Badge tone="neutral">{configuration.infill}% infill</Badge>
          <Badge tone="neutral">{configuration.colorName}</Badge>
          <Badge tone="neutral">Qty {configuration.quantity}</Badge>
        </div>

        <div className="mt-3 space-y-1 text-[12px] text-ink-500">
          <p className="flex items-center gap-1.5">
            <Clock3 size={12} /> Estimated Print Time: <span className="font-semibold text-ink-700">{formatDuration(pricing.estimatedPrintHours)}</span>
          </p>
          <p>
            Estimated Material: <span className="font-semibold text-ink-700">{pricing.estimatedGrams}g</span>
          </p>
          {!justAccepted && order.status !== 'placed' && order.status !== 'declined' && (
            <p>
              Estimated completion: <span className="font-semibold text-ink-700">{order.estimatedDeliveryLabel}</span>
            </p>
          )}
        </div>

        <h2 className="mb-2.5 mt-6 text-[13px] font-semibold uppercase tracking-wide text-ink-400">
          Your Earnings Estimate
        </h2>
        <div className="rounded-2xl border border-ink-200 bg-white p-4">
          <FinRow icon={CreditCard} label="Customer Price" value={formatINR(pricing.customerPrice)} />
          <FinRow icon={Receipt} label="Platform Fee" value={`− ${formatINR(pricing.platformFee)}`} />
          <div className="my-1 border-t border-ink-100" />
          <FinRow icon={Wallet} label="Estimated Seller Payout" value={formatINR(pricing.sellerPayout)} strong />
          <FinRow icon={TrendingDown} label="Estimated Seller Cost" value={`− ${formatINR(pricing.estimatedSellerCost)}`} />
          <div className="mt-2 flex items-center justify-between border-t border-ink-100 pt-2.5">
            <span className="inline-flex items-center gap-1.5 text-[14px] font-bold text-ink-950">
              <TrendingUp size={15} className="text-trust-600" /> Estimated Profit
            </span>
            <span className="text-[17px] font-bold text-trust-600">{formatINR(pricing.estimatedProfit)}</span>
          </div>
        </div>
        <p className="mt-2 text-[11px] text-ink-400">
          Seller payout is what Akaar pays you after its platform fee. Seller cost is our estimate of your raw
          material and machine-time cost for this job — your actual profit may vary.
        </p>

        <Button
          variant="outline"
          fullWidth
          size="md"
          className="mt-5"
          icon={<MessageCircle size={16} />}
          onClick={() => navigate(`/chat/${order.id}`)}
        >
          Chat with {order.customerName}
        </Button>
      </div>

      <div className="sticky bottom-20 z-30 border-t border-ink-200 bg-paper/95 px-5 py-4 backdrop-blur">
        {order.status === 'placed' ? (
          <div className="flex gap-2.5">
            <Button
              variant="secondary"
              size="lg"
              fullWidth
              onClick={() => {
                declineOrder(order.id);
                navigate('/partner/jobs');
              }}
            >
              Decline
            </Button>
            <Button size="lg" fullWidth onClick={() => acceptOrder(order.id)}>
              Accept Job
            </Button>
          </div>
        ) : nextAction ? (
          <Button fullWidth size="lg" onClick={() => advanceOrderStatus(order.id)}>
            {nextAction}
          </Button>
        ) : (
          <div className="flex items-center justify-center gap-1.5 py-2 text-[13px] font-medium text-ink-500">
            {order.status === 'delivered' ? 'This job is complete.' : 'This job was declined.'}
          </div>
        )}
      </div>
    </div>
  );
}

function FinRow({
  icon: Icon,
  label,
  value,
  strong,
}: {
  icon: typeof Wallet;
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="inline-flex items-center gap-1.5 text-[12.5px] text-ink-500">
        <Icon size={13} className="text-ink-400" /> {label}
      </span>
      <span className={`text-[13.5px] ${strong ? 'font-bold text-ink-900' : 'font-medium text-ink-700'}`}>{value}</span>
    </div>
  );
}
