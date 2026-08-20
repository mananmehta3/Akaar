import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { RotateCcw, ZoomIn, ZoomOut, Minus, Plus, Sparkles, Info, Check, X, Ruler, Box as BoxIcon, Palette } from 'lucide-react';
import FlowHeader from '../../components/layout/FlowHeader';
import Button from '../../components/ui/Button';
import Chip from '../../components/ui/Chip';
import Badge from '../../components/ui/Badge';
import ModelViewer, { type ModelViewerHandle } from '../../components/three/ModelViewer';
import { findDesign } from '../../data/designs';
import { useAppStore, RECOMMENDED_CONFIG } from '../../store/useAppStore';
import { calculatePrice, referenceSellerConfig } from '../../lib/pricing';
import { formatINR, formatDuration } from '../../lib/format';
import type { Material, Quality, Infill } from '../../types';

const MATERIALS: Material[] = ['PLA', 'PETG', 'ABS', 'Resin'];
const QUALITIES: Quality[] = ['Draft', 'Standard', 'High Detail'];
const INFILLS: Infill[] = [10, 20, 30, 50, 80];
const COLORS: { hex: string; name: string }[] = [
  { hex: '#1E1B15', name: 'Black' },
  { hex: '#FBFAF7', name: 'White' },
  { hex: '#7A6F5F', name: 'Grey' },
  { hex: '#D63A3A', name: 'Red' },
  { hex: '#3B6FE0', name: 'Blue' },
];

export default function DesignDetail() {
  const { designId } = useParams();
  const navigate = useNavigate();
  const viewerRef = useRef<ModelViewerHandle>(null);
  const customColorRef = useRef<HTMLInputElement>(null);
  const [showRecommend, setShowRecommend] = useState(true);
  const [customColor, setCustomColor] = useState('#8A5CF6');

  const designs = useAppStore((s) => s.designs);
  const currentDesignId = useAppStore((s) => s.currentDesignId);
  const setDesign = useAppStore((s) => s.setDesign);
  const config = useAppStore((s) => s.config);
  const updateConfig = useAppStore((s) => s.updateConfig);
  const applyRecommendedConfig = useAppStore((s) => s.applyRecommendedConfig);

  const activeId = designId ?? currentDesignId;
  const design = useMemo(() => findDesign(designs, activeId), [designs, activeId]);

  useEffect(() => {
    if (activeId !== currentDesignId) setDesign(activeId);
  }, [activeId, currentDesignId, setDesign]);

  const pricing = useMemo(
    () => calculatePrice(design, referenceSellerConfig(), config, 'delivery'),
    [design, config]
  );

  const isRecommended =
    config.material === RECOMMENDED_CONFIG.material &&
    config.quality === RECOMMENDED_CONFIG.quality &&
    config.infill === RECOMMENDED_CONFIG.infill;

  const isPresetColor = COLORS.some((c) => c.hex.toLowerCase() === config.color.toLowerCase());

  return (
    <div className="flex flex-1 flex-col">
      <FlowHeader title={design.name} subtitle={design.isDemo ? 'Demo STL' : design.fileName} />

      <div className="relative h-64 shrink-0 bg-ink-50">
        <ModelViewer
          ref={viewerRef}
          geometryUrl={design.geometryUrl}
          color={config.color}
          className="h-full w-full"
        />
        <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/85 px-2.5 py-1 text-[10.5px] font-medium text-ink-500 backdrop-blur">
          Drag to rotate · Pinch to zoom
        </div>
        <div className="absolute bottom-3 right-3 flex gap-2">
          <button
            onClick={() => viewerRef.current?.zoomOut()}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink-700 shadow-card active:scale-95"
            aria-label="Zoom out"
          >
            <ZoomOut size={15} />
          </button>
          <button
            onClick={() => viewerRef.current?.zoomIn()}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink-700 shadow-card active:scale-95"
            aria-label="Zoom in"
          >
            <ZoomIn size={15} />
          </button>
          <button
            onClick={() => viewerRef.current?.reset()}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink-700 shadow-card active:scale-95"
            aria-label="Rotate / Reset view"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      <div className="flex-1 px-5 pb-32 pt-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] font-bold text-ink-950">Your Design</h2>
          <Badge tone="neutral">{design.fileType}</Badge>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-ink-200 bg-white p-3 text-center">
            <Ruler size={15} className="mx-auto text-ink-600" />
            <p className="mt-1.5 text-[12.5px] font-bold text-ink-900">{design.dimensionsMm.x.toFixed(1)} mm</p>
            <p className="text-[10px] text-ink-500">Length (X)</p>
          </div>
          <div className="rounded-2xl border border-ink-200 bg-white p-3 text-center">
            <Ruler size={15} className="mx-auto rotate-90 text-ink-600" />
            <p className="mt-1.5 text-[12.5px] font-bold text-ink-900">{design.dimensionsMm.y.toFixed(1)} mm</p>
            <p className="text-[10px] text-ink-500">Width (Y)</p>
          </div>
          <div className="rounded-2xl border border-ink-200 bg-white p-3 text-center">
            <BoxIcon size={15} className="mx-auto text-ink-600" />
            <p className="mt-1.5 text-[12.5px] font-bold text-ink-900">{design.dimensionsMm.z.toFixed(1)} mm</p>
            <p className="text-[10px] text-ink-500">Height (Z)</p>
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between rounded-2xl bg-ink-50 px-4 py-2.5">
          <span className="text-[12.5px] text-ink-600">Estimated volume (measured)</span>
          <span className="text-[13.5px] font-bold text-ink-900">{design.volumeCm3.toFixed(1)} cm³</span>
        </div>

        {showRecommend && (
          <div className="mt-4 rounded-2xl border border-brand-200 bg-brand-50 p-4">
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white">
                <Sparkles size={14} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[12px] font-semibold uppercase tracking-wide text-brand-600">
                    Not sure what to choose?
                  </p>
                  <button
                    onClick={() => setShowRecommend(false)}
                    aria-label="Dismiss"
                    className="-mr-1 -mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-brand-400 active:scale-95"
                  >
                    <X size={14} />
                  </button>
                </div>
                <p className="mt-1 text-[13.5px] font-semibold text-ink-900">
                  Recommended for your design: PLA · Standard Quality · 20% Infill
                </p>
                <p className="mt-1 text-[12.5px] text-ink-600">Good balance of price, strength and finish.</p>
                {isRecommended ? (
                  <p className="mt-2.5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-trust-600">
                    <Check size={14} strokeWidth={3} /> Recommended settings applied
                  </p>
                ) : (
                  <Button size="sm" variant="dark" className="mt-2.5" onClick={() => applyRecommendedConfig()}>
                    Use Recommended Settings
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

        <h3 className="mb-3 mt-6 text-[13px] font-semibold uppercase tracking-wide text-ink-400">
          Configure Your Print
        </h3>

        <p className="mb-2 text-[12.5px] font-semibold text-ink-700">Material</p>
        <div className="grid grid-cols-4 gap-2">
          {MATERIALS.map((m) => (
            <Chip key={m} label={m} active={config.material === m} onClick={() => updateConfig({ material: m })} />
          ))}
        </div>

        <p className="mb-2 mt-4 text-[12.5px] font-semibold text-ink-700">Quality</p>
        <div className="grid grid-cols-3 gap-2">
          {QUALITIES.map((q) => (
            <Chip key={q} label={q} active={config.quality === q} onClick={() => updateConfig({ quality: q })} />
          ))}
        </div>

        <p className="mb-2 mt-4 text-[12.5px] font-semibold text-ink-700">Infill</p>
        <div className="grid grid-cols-5 gap-1.5">
          {INFILLS.map((inf) => (
            <Chip
              key={inf}
              label={`${inf}%`}
              active={config.infill === inf}
              onClick={() => updateConfig({ infill: inf })}
              className="!px-1.5 !py-2 text-[12px]"
            />
          ))}
        </div>

        <p className="mb-2 mt-4 text-[12.5px] font-semibold text-ink-700">Colour</p>
        <div className="flex flex-wrap gap-2.5">
          {COLORS.map((c) => (
            <button
              key={c.hex}
              onClick={() => updateConfig({ color: c.hex, colorName: c.name })}
              className="flex flex-col items-center gap-1"
              aria-label={c.name}
            >
              <span
                className="h-9 w-9 rounded-full border-2 transition-transform active:scale-95"
                style={{
                  backgroundColor: c.hex,
                  borderColor: config.color === c.hex ? 'var(--color-brand-500)' : 'var(--color-ink-200)',
                }}
              />
              <span className="text-[10px] text-ink-500">{c.name}</span>
            </button>
          ))}
          <button
            onClick={() => customColorRef.current?.click()}
            className="flex flex-col items-center gap-1"
            aria-label="Other colour"
          >
            <span
              className="flex h-9 w-9 items-center justify-center rounded-full border-2"
              style={{
                backgroundColor: !isPresetColor ? config.color : '#fff',
                borderColor: !isPresetColor ? 'var(--color-brand-500)' : 'var(--color-ink-200)',
              }}
            >
              {isPresetColor && <Palette size={14} className="text-ink-500" />}
            </span>
            <span className="text-[10px] text-ink-500">Other</span>
            <input
              ref={customColorRef}
              type="color"
              value={customColor}
              onChange={(e) => {
                setCustomColor(e.target.value);
                updateConfig({ color: e.target.value, colorName: 'Custom' });
              }}
              className="h-0 w-0 opacity-0"
            />
          </button>
        </div>

        <p className="mb-2 mt-4 text-[12.5px] font-semibold text-ink-700">Quantity</p>
        <div className="flex w-fit items-center gap-4 rounded-2xl border border-ink-200 bg-white px-4 py-2">
          <button
            onClick={() => updateConfig({ quantity: Math.max(1, config.quantity - 1) })}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-ink-100 text-ink-700 active:scale-95"
          >
            <Minus size={14} />
          </button>
          <span className="w-5 text-center text-[15px] font-semibold text-ink-900">{config.quantity}</span>
          <button
            onClick={() => updateConfig({ quantity: Math.min(9, config.quantity + 1) })}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-ink-100 text-ink-700 active:scale-95"
          >
            <Plus size={14} />
          </button>
        </div>

        <h3 className="mb-3 mt-6 text-[13px] font-semibold uppercase tracking-wide text-ink-400">
          Estimated Price
        </h3>
        <div className="rounded-2xl border border-ink-200 bg-white p-4">
          <Row label="Material" value={formatINR(pricing.materialCost)} />
          <Row label="Machine time" value={formatINR(pricing.machineCost)} />
          <Row label="Platform fee" value={formatINR(pricing.platformFee)} />
          <Row label="Delivery" value={formatINR(pricing.deliveryFee)} />
          <div className="mt-2 flex items-center justify-between border-t border-ink-100 pt-2.5">
            <span className="text-[14px] font-bold text-ink-950">Total</span>
            <span className="text-[17px] font-bold text-ink-950">{formatINR(pricing.customerPrice)}</span>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2.5">
          <MiniStat label="Print time" value={formatDuration(pricing.estimatedPrintHours)} />
          <MiniStat label="Material" value={`${pricing.estimatedGrams} g`} />
          <MiniStat label="Volume printed" value={`${pricing.estimatedVolumeCm3} cm³`} />
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-2xl bg-ink-50 px-3.5 py-3 text-[11.5px] text-ink-500">
          <Info size={14} className="mt-0.5 shrink-0" />
          Dimensions and volume are measured from your actual file. Material, time and price are estimates —
          they refine once you pick a seller, and may vary slightly from the final print.
        </div>
      </div>

      <div className="sticky bottom-20 z-30 border-t border-ink-200 bg-paper/95 px-5 py-4 backdrop-blur">
        <div className="mb-3 flex items-baseline justify-between">
          <span className="text-[12.5px] text-ink-500">Estimated print price</span>
          <span className="text-[19px] font-bold text-ink-950">{formatINR(pricing.customerPrice)}</span>
        </div>
        <Button fullWidth size="lg" onClick={() => navigate('/instant-match')}>
          Find Compatible Printers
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

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-ink-200 bg-white p-3 text-center">
      <p className="text-[13px] font-bold text-ink-900">{value}</p>
      <p className="text-[10px] text-ink-500">{label}</p>
    </div>
  );
}
