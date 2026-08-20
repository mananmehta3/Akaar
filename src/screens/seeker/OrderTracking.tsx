import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MessageCircle, FileText, LifeBuoy, PartyPopper, Clock3 } from 'lucide-react';
import FlowHeader from '../../components/layout/FlowHeader';
import Button from '../../components/ui/Button';
import ProgressSteps from '../../components/ui/ProgressSteps';
import ModelViewer from '../../components/three/ModelViewer';
import { findDesign } from '../../data/designs';
import { findPrinter } from '../../data/printers';
import { useAppStore } from '../../store/useAppStore';
import { ORDER_STEPS } from '../../types';
import { formatINR } from '../../lib/format';
import { STATUS_CHIP_LABEL, STATUS_DOT_CLASS } from '../../lib/orders';

// Every one of these copy blocks reflects the REAL shared order.status — there is
// no timer anywhere that fakes progress. The seller must actually accept the order,
// and actually advance it, for the customer to see anything change here.
const STATUS_COPY: Record<string, { headline: string; subtext: string }> = {
  placed: {
    headline: 'Waiting for seller confirmation',
    subtext: "The printer partner has received your request. You'll be notified when they accept it.",
  },
  accepted: {
    headline: 'Order Accepted ✓',
    subtext: 'Your printer partner has accepted the order.',
  },
  printing: {
    headline: 'Your design is now being printed.',
    subtext: 'The printer partner is producing your design right now.',
  },
  quality_check: {
    headline: 'Quality check in progress.',
    subtext: 'Your printer partner is inspecting the finished print.',
  },
  dispatched: {
    headline: 'On its way to you.',
    subtext: 'Your print is ready and on its way.',
  },
};

export default function OrderTracking() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const order = useAppStore((s) => s.orders.find((o) => o.id === orderId));

  const designs = useAppStore((s) => s.designs);
  const printers = useAppStore((s) => s.printers);
  const design = useMemo(() => (order ? findDesign(designs, order.designId) : undefined), [order, designs]);
  const printer = useMemo(() => (order ? findPrinter(printers, order.printerId) : undefined), [order, printers]);

  if (!order || !design || !printer) {
    return (
      <div className="flex flex-1 flex-col">
        <FlowHeader title="Order" />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
          <p className="text-[14px] text-ink-500">Order not found.</p>
          <Button onClick={() => navigate('/orders')}>View My Orders</Button>
        </div>
      </div>
    );
  }

  const activeIndex = ORDER_STEPS.findIndex((s) => s.key === order.status);
  const delivered = order.status === 'delivered';
  const declined = order.status === 'declined';
  const statusCopy = STATUS_COPY[order.status];

  return (
    <div className="flex flex-1 flex-col">
      <FlowHeader title={`Order ${order.id}`} subtitle={printer.partnerName} closeTo="/orders" />

      <div className="flex-1 px-5 pb-10 pt-3">
        {!declined && !delivered && (
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-ink-50 px-3 py-1.5">
            <span className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT_CLASS[order.status]}`} />
            <span className="text-[12px] font-semibold text-ink-700">{STATUS_CHIP_LABEL[order.status]}</span>
          </div>
        )}

        {declined ? (
          <div className="flex flex-col items-center rounded-3xl bg-brand-50 px-5 py-6 text-center">
            <h1 className="text-[18px] font-bold text-brand-700">This seller declined your order</h1>
            <p className="mt-1 text-[13px] text-brand-600">Try selecting another compatible printer.</p>
            <Button className="mt-3" size="sm" onClick={() => navigate('/instant-match')}>
              Find Another Printer
            </Button>
          </div>
        ) : delivered ? (
          <div className="flex flex-col items-center rounded-3xl bg-trust-50 px-5 py-6 text-center">
            <PartyPopper size={26} className="text-trust-600" />
            <h1 className="mt-2 text-[18px] font-bold text-trust-700">Delivered! Enjoy your print.</h1>
            <p className="mt-1 text-[13px] text-trust-600">
              {design.name} from {printer.partnerName}
            </p>
          </div>
        ) : (
          <>
            <h1 className="text-[19px] font-bold leading-snug text-ink-950">{statusCopy.headline}</h1>
            <p className="mt-1 text-[13.5px] text-ink-500">{statusCopy.subtext}</p>
            {order.status !== 'placed' && (
              <p className="mt-2 flex items-center gap-1.5 text-[12.5px] font-medium text-ink-600">
                <Clock3 size={13} /> Estimated completion: {order.estimatedDeliveryLabel}
              </p>
            )}
          </>
        )}

        <ModelViewer
          geometryUrl={design.geometryUrl}
          color={order.configuration.color}
          interactive={false}
          autoRotate
          className="mt-4 h-44 w-full overflow-hidden rounded-3xl border border-ink-200"
        />

        {!declined && (
          <div className="mt-6 rounded-3xl border border-ink-200 bg-white p-4">
            <ProgressSteps
              steps={ORDER_STEPS.map((s) => ({ key: s.key, label: s.label }))}
              activeIndex={delivered ? ORDER_STEPS.length : activeIndex}
            />
          </div>
        )}

        <div className="mt-5 grid grid-cols-3 gap-2.5">
          <ActionButton icon={MessageCircle} label="Contact seller" onClick={() => navigate(`/chat/${order.id}`)} />
          <ActionButton icon={FileText} label="Order details" onClick={() => navigate('/orders')} />
          <ActionButton icon={LifeBuoy} label="Help" onClick={() => navigate('/profile')} />
        </div>

        <h2 className="mb-2.5 mt-7 text-[13px] font-semibold uppercase tracking-wide text-ink-400">
          Order summary
        </h2>
        <div className="rounded-2xl border border-ink-200 bg-white p-4">
          <SummaryRow label="Design" value={design.name} />
          <SummaryRow label="Configuration" value={`${order.configuration.material} · ${order.configuration.quality} · ${order.configuration.colorName}`} />
          <SummaryRow label="Quantity" value={`${order.configuration.quantity}`} />
          <SummaryRow label="Fulfillment" value={order.fulfillment === 'delivery' ? 'Delivery' : 'Pickup'} />
          <div className="mt-2 flex items-center justify-between border-t border-ink-100 pt-2.5">
            <span className="text-[13.5px] font-bold text-ink-950">Total paid</span>
            <span className="text-[15px] font-bold text-ink-950">{formatINR(order.pricing.customerPrice)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-[13px] text-ink-500">{label}</span>
      <span className="text-[13px] font-medium text-ink-800">{value}</span>
    </div>
  );
}

function ActionButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof MessageCircle;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 rounded-2xl border border-ink-200 bg-white py-3 active:scale-[0.98]"
    >
      <Icon size={17} className="text-ink-600" />
      <span className="text-center text-[10.5px] font-medium leading-tight text-ink-600">{label}</span>
    </button>
  );
}
