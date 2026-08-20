import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapPin, ShieldCheck, Box, Layers, Clock3, Star } from 'lucide-react';
import FlowHeader from '../../components/layout/FlowHeader';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import StarRating from '../../components/ui/StarRating';
import ModelViewer from '../../components/three/ModelViewer';
import { findPrinter } from '../../data/printers';
import { findDesign } from '../../data/designs';
import { useAppStore } from '../../store/useAppStore';
import { calculatePrice } from '../../lib/pricing';
import { formatINR, formatKm, formatDuration } from '../../lib/format';

export default function PrinterDetail() {
  const { printerId } = useParams();
  const navigate = useNavigate();
  const designs = useAppStore((s) => s.designs);
  const printers = useAppStore((s) => s.printers);
  const currentDesignId = useAppStore((s) => s.currentDesignId);
  const config = useAppStore((s) => s.config);
  const selectPrinter = useAppStore((s) => s.selectPrinter);

  const printer = printerId ? findPrinter(printers, printerId) : undefined;
  const design = useMemo(() => findDesign(designs, currentDesignId), [designs, currentDesignId]);

  if (!printer) {
    return (
      <div className="flex flex-1 flex-col">
        <FlowHeader title="Printer" />
        <p className="p-6 text-center text-ink-500">Printer not found.</p>
      </div>
    );
  }

  const pricing = calculatePrice(design, printer, config, 'delivery');

  return (
    <div className="flex flex-1 flex-col">
      <FlowHeader title={printer.partnerName} subtitle={printer.locationArea} />

      <div className="flex-1 px-5 pb-32 pt-4">
        <div className="flex items-center gap-3.5">
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-[22px] font-bold text-white"
            style={{ backgroundColor: printer.avatarColor }}
          >
            {printer.partnerName.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h1 className="truncate text-[17px] font-bold text-ink-950">{printer.partnerName}</h1>
              {printer.verified && <ShieldCheck size={16} className="shrink-0 text-trust-500" />}
            </div>
            <p className="text-[12.5px] text-ink-500">Owner · {printer.ownerName}</p>
            <div className="mt-1 flex items-center gap-2 text-[12.5px] text-ink-600">
              <StarRating rating={printer.rating} size={13} />
              <span>·</span>
              <span>{printer.completedPrints} completed prints</span>
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-1.5 text-[12.5px] text-ink-500">
          <MapPin size={13} /> {formatKm(printer.distanceKm)} away · {printer.locationArea}
        </div>

        <p className="mt-3 text-[13px] leading-relaxed text-ink-600">{printer.bio}</p>

        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-ink-200 bg-white p-3">
          <ModelViewer
            geometryUrl={design.geometryUrl}
            color={config.color}
            interactive={false}
            autoRotate
            className="h-14 w-14 shrink-0 overflow-hidden rounded-xl"
          />
          <div className="min-w-0 flex-1 text-[12px] text-ink-500">
            <p className="text-[13px] font-semibold text-ink-900">Quoting for: {design.name}</p>
            <p>
              {config.material} · {config.quality} · {config.infill}% infill
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-ink-200 bg-white p-3 text-center">
            <Star size={16} className="mx-auto text-amber-500" />
            <p className="mt-1 text-[14px] font-bold text-ink-900">{printer.rating.toFixed(1)}</p>
            <p className="text-[10.5px] text-ink-500">Rating</p>
          </div>
          <div className="rounded-2xl border border-ink-200 bg-white p-3 text-center">
            <Box size={16} className="mx-auto text-ink-600" />
            <p className="mt-1 text-[14px] font-bold text-ink-900">{printer.completedPrints}</p>
            <p className="text-[10.5px] text-ink-500">Prints</p>
          </div>
          <div className="rounded-2xl border border-ink-200 bg-white p-3 text-center">
            <Clock3 size={16} className="mx-auto text-trust-600" />
            <p className="mt-1 text-[14px] font-bold text-ink-900">{printer.onTimePct}%</p>
            <p className="text-[10.5px] text-ink-500">On-time</p>
          </div>
        </div>

        <h2 className="mb-2.5 mt-6 text-[13px] font-semibold uppercase tracking-wide text-ink-400">Printer</h2>
        <div className="rounded-2xl border border-ink-200 bg-white p-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-50 text-ink-700">
              <Layers size={17} />
            </div>
            <div>
              <p className="text-[14px] font-semibold text-ink-900">{printer.model}</p>
              <p className="text-[11.5px] text-ink-500">{printer.type} printer</p>
            </div>
          </div>
          <div className="mt-3.5 border-t border-ink-100 pt-3.5">
            <p className="text-[11.5px] font-semibold text-ink-500">Capabilities</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {printer.materials.map((m) => (
                <Badge key={m} tone={m === config.material ? 'brand' : 'neutral'}>
                  {m}
                </Badge>
              ))}
            </div>
          </div>
          <div className="mt-3.5 border-t border-ink-100 pt-3.5">
            <p className="text-[11.5px] font-semibold text-ink-500">Build volume</p>
            <p className="mt-1 text-[13px] text-ink-800">
              {printer.buildVolumeMm.x} × {printer.buildVolumeMm.y} × {printer.buildVolumeMm.z} mm
            </p>
          </div>
        </div>

        <h2 className="mb-2.5 mt-6 text-[13px] font-semibold uppercase tracking-wide text-ink-400">
          Previous prints
        </h2>
        <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
          {printer.previousPrints.map((p) => (
            <div key={p.id} className="w-28 shrink-0">
              <div
                className="flex h-28 w-28 items-center justify-center rounded-2xl"
                style={{ backgroundColor: `${p.color}22` }}
              >
                <div className="h-12 w-12 rounded-xl" style={{ backgroundColor: p.color }} />
              </div>
              <p className="mt-1.5 line-clamp-2 text-[11px] leading-tight text-ink-500">{p.label}</p>
            </div>
          ))}
        </div>

        <div className="mb-2.5 mt-6 flex items-center justify-between">
          <h2 className="text-[13px] font-semibold uppercase tracking-wide text-ink-400">
            Reviews ({printer.reviews.length})
          </h2>
        </div>
        <div className="space-y-2.5">
          {printer.reviews.map((r) => (
            <div key={r.id} className="rounded-2xl border border-ink-200 bg-white p-3.5">
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-semibold text-ink-900">{r.author}</p>
                <StarRating rating={r.rating} size={11} />
              </div>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink-600">{r.text}</p>
              <p className="mt-1 text-[10.5px] text-ink-400">
                {r.designName} · {r.daysAgo}d ago
              </p>
            </div>
          ))}
        </div>

        <h2 className="mb-2.5 mt-6 text-[13px] font-semibold uppercase tracking-wide text-ink-400">
          Pricing for your design
        </h2>
        <div className="rounded-2xl border border-ink-200 bg-white p-4">
          <Row label="Material" value={formatINR(pricing.materialCost)} />
          <Row label="Machine time" value={formatINR(pricing.machineCost)} />
          <Row label="Platform fee" value={formatINR(pricing.platformFee)} />
          <Row label="Delivery" value={formatINR(pricing.deliveryFee)} />
          <div className="mt-2 flex items-center justify-between border-t border-ink-100 pt-2.5">
            <span className="text-[14px] font-bold text-ink-950">Total</span>
            <span className="text-[16px] font-bold text-ink-950">{formatINR(pricing.customerPrice)}</span>
          </div>
        </div>
        <p className="mt-2 text-center text-[11.5px] text-ink-500">
          Estimated print time with this printer: {formatDuration(pricing.estimatedPrintHours)}
        </p>
      </div>

      <div className="sticky bottom-20 z-30 border-t border-ink-200 bg-paper/95 px-5 py-4 backdrop-blur">
        <Button
          fullWidth
          size="lg"
          onClick={() => {
            selectPrinter(printer.id);
            navigate('/checkout');
          }}
        >
          Select This Printer
        </Button>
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
