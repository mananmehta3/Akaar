import { useNavigate } from 'react-router-dom';
import { PackageOpen, ChevronRight } from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import ModelViewer from '../../components/three/ModelViewer';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { findDesign } from '../../data/designs';
import { findPrinter } from '../../data/printers';
import { formatINR, relativeTime } from '../../lib/format';
import { STATUS_CHIP_LABEL } from '../../lib/orders';

export default function Orders() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const designs = useAppStore((s) => s.designs);
  const printers = useAppStore((s) => s.printers);
  const orders = useAppStore((s) => s.orders).filter((o) => o.customerId === currentUser?.id);

  return (
    <div className="flex flex-1 flex-col pb-6">
      <header className="safe-top shrink-0 px-5 pb-2 pt-6">
        <h1 className="text-[22px] font-bold text-ink-950">My Orders</h1>
        <p className="mt-0.5 text-[13px] text-ink-500">Track prints in progress and past deliveries.</p>
      </header>

      {orders.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
          <PackageOpen size={38} className="text-ink-300" />
          <p className="text-[14px] font-semibold text-ink-800">No orders yet</p>
          <p className="text-[12.5px] text-ink-500">Upload a design to place your first order.</p>
          <Button className="mt-2" onClick={() => navigate('/upload')}>
            Print My Design
          </Button>
        </div>
      ) : (
        <div className="mt-2 flex-1 space-y-3 px-5">
          {orders.map((o) => {
            const design = findDesign(designs, o.designId);
            const printer = findPrinter(printers, o.printerId);
            const delivered = o.status === 'delivered';
            return (
              <button
                key={o.id}
                onClick={() => navigate(`/order/${o.id}`)}
                className="flex w-full items-center gap-3 rounded-2xl border border-ink-200 bg-white p-3.5 text-left active:scale-[0.99]"
              >
                <ModelViewer
                  geometryUrl={design.geometryUrl}
                  color={o.configuration.color}
                  interactive={false}
                  className="h-12 w-12 shrink-0 overflow-hidden rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <p className="truncate text-[14px] font-semibold text-ink-900">{design.name}</p>
                    <Badge tone={delivered ? 'trust' : o.status === 'declined' ? 'neutral' : 'brand'}>
                      {STATUS_CHIP_LABEL[o.status]}
                    </Badge>
                  </div>
                  <p className="mt-0.5 truncate text-[12px] text-ink-500">
                    {printer?.partnerName} · {formatINR(o.pricing.customerPrice)}
                  </p>
                  <p className="text-[11px] text-ink-400">
                    {o.id} · Created {relativeTime(o.createdAt)}
                  </p>
                </div>
                <ChevronRight size={16} className="shrink-0 text-ink-400" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
