import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, PackageCheck, ShieldCheck, ChevronRight, Lock } from 'lucide-react';
import FlowHeader from '../../components/layout/FlowHeader';
import Button from '../../components/ui/Button';
import ModelViewer from '../../components/three/ModelViewer';
import { findDesign } from '../../data/designs';
import { findPrinter } from '../../data/printers';
import { useAppStore } from '../../store/useAppStore';
import { calculatePrice } from '../../lib/pricing';
import { formatINR, formatKm } from '../../lib/format';
import type { FulfillmentMethod } from '../../types';

export default function Checkout() {
  const navigate = useNavigate();
  const designs = useAppStore((s) => s.designs);
  const printers = useAppStore((s) => s.printers);
  const currentDesignId = useAppStore((s) => s.currentDesignId);
  const config = useAppStore((s) => s.config);
  const selectedPrinterId = useAppStore((s) => s.selectedPrinterId);
  const fulfillment = useAppStore((s) => s.fulfillment);
  const setFulfillment = useAppStore((s) => s.setFulfillment);
  const placeOrder = useAppStore((s) => s.placeOrder);
  const [placing, setPlacing] = useState(false);

  const design = useMemo(() => findDesign(designs, currentDesignId), [designs, currentDesignId]);
  const printer = selectedPrinterId ? findPrinter(printers, selectedPrinterId) : undefined;

  if (!printer) {
    return (
      <div className="flex flex-1 flex-col">
        <FlowHeader title="Checkout" />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
          <p className="text-[14px] text-ink-500">No printer selected yet.</p>
          <Button onClick={() => navigate('/instant-match')}>Find Compatible Printers</Button>
        </div>
      </div>
    );
  }

  const method: FulfillmentMethod = printer.deliverySupported ? fulfillment : 'pickup';
  const pricing = calculatePrice(design, printer, config, method);

  const handlePlaceOrder = () => {
    setPlacing(true);
    setTimeout(() => {
      const id = placeOrder();
      navigate(`/order/${id}`, { replace: true });
    }, 700);
  };

  return (
    <div className="flex flex-1 flex-col">
      <FlowHeader title="Checkout" subtitle="Review and place your order" />

      <div className="flex-1 px-5 pb-32 pt-3">
        <h2 className="mb-2.5 text-[13px] font-semibold uppercase tracking-wide text-ink-400">Your print</h2>
        <div className="flex items-center gap-3 rounded-2xl border border-ink-200 bg-white p-3">
          <ModelViewer
            geometryUrl={design.geometryUrl}
            color={config.color}
            interactive={false}
            autoRotate
            className="h-16 w-16 shrink-0 overflow-hidden rounded-xl"
          />
          <div className="min-w-0 flex-1 text-[12.5px] text-ink-600">
            <p className="text-[14px] font-semibold text-ink-900">{design.name}</p>
            <p>
              {config.material} · {config.quality}
            </p>
            <p>
              {config.colorName} · Qty {config.quantity}
            </p>
          </div>
        </div>

        <h2 className="mb-2.5 mt-6 text-[13px] font-semibold uppercase tracking-wide text-ink-400">Printer</h2>
        <button
          onClick={() => navigate(`/printers/${printer.id}`)}
          className="flex w-full items-center gap-3 rounded-2xl border border-ink-200 bg-white p-3 active:scale-[0.99]"
        >
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[14px] font-bold text-white"
            style={{ backgroundColor: printer.avatarColor }}
          >
            {printer.partnerName.charAt(0)}
          </div>
          <div className="min-w-0 flex-1 text-left">
            <p className="flex items-center gap-1 text-[14px] font-semibold text-ink-900">
              {printer.partnerName}
              {printer.verified && <ShieldCheck size={13} className="text-trust-500" />}
            </p>
            <p className="text-[11.5px] text-ink-500">
              ★ {printer.rating.toFixed(1)} · {formatKm(printer.distanceKm)} away
            </p>
          </div>
          <ChevronRight size={16} className="text-ink-400" />
        </button>

        <h2 className="mb-2.5 mt-6 text-[13px] font-semibold uppercase tracking-wide text-ink-400">Fulfillment</h2>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            disabled={!printer.deliverySupported}
            onClick={() => setFulfillment('delivery')}
            className={`flex flex-col items-center gap-1.5 rounded-2xl border px-3 py-3.5 disabled:opacity-40 ${
              method === 'delivery' ? 'border-brand-500 bg-brand-50' : 'border-ink-200 bg-white'
            }`}
          >
            <Truck size={18} className={method === 'delivery' ? 'text-brand-600' : 'text-ink-500'} />
            <span className="text-[12.5px] font-semibold text-ink-900">Delivery</span>
            <span className="text-[10.5px] text-ink-500">
              {printer.deliverySupported ? 'To your address' : 'Not available'}
            </span>
          </button>
          <button
            disabled={!printer.pickupSupported}
            onClick={() => setFulfillment('pickup')}
            className={`flex flex-col items-center gap-1.5 rounded-2xl border px-3 py-3.5 disabled:opacity-40 ${
              method === 'pickup' ? 'border-brand-500 bg-brand-50' : 'border-ink-200 bg-white'
            }`}
          >
            <PackageCheck size={18} className={method === 'pickup' ? 'text-brand-600' : 'text-ink-500'} />
            <span className="text-[12.5px] font-semibold text-ink-900">Pickup</span>
            <span className="text-[10.5px] text-ink-500">
              {printer.pickupSupported ? 'From printer location' : 'Not available'}
            </span>
          </button>
        </div>

        <h2 className="mb-2.5 mt-6 text-[13px] font-semibold uppercase tracking-wide text-ink-400">
          Price breakdown
        </h2>
        <div className="rounded-2xl border border-ink-200 bg-white p-4">
          <Row label="Material" value={formatINR(pricing.materialCost)} />
          <Row label="Machine time" value={formatINR(pricing.machineCost)} />
          <Row label="Platform fee" value={formatINR(pricing.platformFee)} />
          <Row label={method === 'pickup' ? 'Delivery (pickup — free)' : 'Delivery'} value={formatINR(pricing.deliveryFee)} />
          <div className="mt-2 flex items-center justify-between border-t border-ink-100 pt-2.5">
            <span className="text-[14px] font-bold text-ink-950">Total</span>
            <span className="text-[17px] font-bold text-ink-950">{formatINR(pricing.customerPrice)}</span>
          </div>
        </div>
      </div>

      <div className="sticky bottom-20 z-30 border-t border-ink-200 bg-paper/95 px-5 py-4 backdrop-blur">
        <div className="mb-3 flex items-baseline justify-between">
          <span className="text-[12.5px] text-ink-500">Total to pay</span>
          <span className="text-[19px] font-bold text-ink-950">{formatINR(pricing.customerPrice)}</span>
        </div>
        <Button fullWidth size="lg" disabled={placing} onClick={handlePlaceOrder}>
          {placing ? 'Placing order…' : 'Place Order'}
        </Button>
        <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] text-ink-400">
          <Lock size={11} /> Secure payment · Protected by Akaar
        </p>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-[13px] text-ink-500">{label}</span>
      <span className="text-[13px] font-medium text-ink-800">{value}</span>
    </div>
  );
}
