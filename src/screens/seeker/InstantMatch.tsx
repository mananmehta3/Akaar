import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Pencil, ArrowRight, PackageSearch } from 'lucide-react';
import FlowHeader from '../../components/layout/FlowHeader';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import StarRating from '../../components/ui/StarRating';
import ModelViewer from '../../components/three/ModelViewer';
import { findDesign } from '../../data/designs';
import { useAppStore } from '../../store/useAppStore';
import { getCompatibleMatches, tagMatches, MATCH_TAG_META } from '../../lib/matching';
import { formatINR, formatKm, etaLabelFromHours } from '../../lib/format';
import type { MatchTag } from '../../types';

const TAG_ORDER: MatchTag[] = ['best_match', 'cheapest', 'fastest', 'best_rated'];

export default function InstantMatch() {
  const navigate = useNavigate();
  const designs = useAppStore((s) => s.designs);
  const printers = useAppStore((s) => s.printers);
  const currentDesignId = useAppStore((s) => s.currentDesignId);
  const config = useAppStore((s) => s.config);
  const selectPrinter = useAppStore((s) => s.selectPrinter);
  const design = useMemo(() => findDesign(designs, currentDesignId), [designs, currentDesignId]);

  const matches = useMemo(() => getCompatibleMatches(design, config, printers), [design, config, printers]);
  const tags = useMemo(() => tagMatches(matches), [matches]);

  if (matches.length === 0) {
    return (
      <div className="flex flex-1 flex-col">
        <FlowHeader title="Your Matches" subtitle={design.name} />
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <PackageSearch size={40} className="text-ink-300" />
          <p className="mt-4 text-[15px] font-semibold text-ink-900">No compatible printers right now</p>
          <p className="mt-1 text-[13px] text-ink-500">Try a different material or quantity.</p>
          <Button className="mt-5" onClick={() => navigate(`/design/${design.id}`)}>
            Edit Configuration
          </Button>
        </div>
      </div>
    );
  }

  const prices = matches.map((m) => m.pricing.customerPrice);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const etas = matches.map((m) => m.etaHours);
  const minEtaLabel = etaLabelFromHours(Math.min(...etas));
  const maxEtaLabel = etaLabelFromHours(Math.max(...etas));
  const best = tags.best_match!;

  const goSelect = (printerId: string, to: 'detail' | 'checkout' = 'detail') => {
    selectPrinter(printerId);
    navigate(to === 'detail' ? `/printers/${printerId}` : '/checkout');
  };

  return (
    <div className="flex flex-1 flex-col">
      <FlowHeader title="Your Matches" subtitle={design.name} />

      <div className="flex-1 px-5 pb-8 pt-3">
        <h1 className="text-[20px] font-bold leading-snug text-ink-950">Your design is ready to print.</h1>
        <p className="mt-1 text-[14px] text-ink-600">
          We found <span className="font-semibold text-ink-900">{matches.length} compatible printers</span> near
          you.
        </p>

        <button
          onClick={() => navigate(`/design/${design.id}`)}
          className="mt-4 flex w-full items-center gap-3 rounded-2xl border border-ink-200 bg-white p-3 text-left active:scale-[0.99]"
        >
          <ModelViewer
            geometryUrl={design.geometryUrl}
            color={config.color}
            interactive={false}
            autoRotate
            className="h-14 w-14 shrink-0 overflow-hidden rounded-xl"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[13.5px] font-semibold text-ink-900">{design.name}</p>
            <p className="truncate text-[11.5px] text-ink-500">
              {config.material} · {config.quality} · {config.colorName} · Qty {config.quantity}
            </p>
          </div>
          <span className="flex items-center gap-1 text-[11.5px] font-medium text-brand-500">
            <Pencil size={12} /> Edit
          </span>
        </button>

        <div className="mt-4 flex items-center justify-between rounded-2xl bg-ink-50 px-4 py-3">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-ink-400">Price range</p>
            <p className="text-[14px] font-semibold text-ink-900">
              {formatINR(minPrice)} – {formatINR(maxPrice)}
            </p>
          </div>
          <div className="h-8 w-px bg-ink-200" />
          <div>
            <p className="text-[11px] uppercase tracking-wide text-ink-400">Delivery</p>
            <p className="text-[14px] font-semibold text-ink-900">
              {minEtaLabel === maxEtaLabel ? minEtaLabel : `${minEtaLabel} – ${maxEtaLabel}`}
            </p>
          </div>
        </div>

        <h2 className="mb-3 mt-6 text-[13px] font-semibold uppercase tracking-wide text-ink-400">
          Compare your options
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {TAG_ORDER.map((tag) => {
            const m = tags[tag];
            if (!m) return null;
            return (
              <button
                key={tag}
                onClick={() => goSelect(m.printer.id)}
                className="flex flex-col items-start rounded-2xl border border-ink-200 bg-white p-3.5 text-left active:scale-[0.98]"
              >
                <Badge tone={tag === 'best_match' ? 'brand' : 'neutral'}>{MATCH_TAG_META[tag].label}</Badge>
                <p className="mt-2 text-[17px] font-bold text-ink-950">{formatINR(m.pricing.customerPrice)}</p>
                <p className="text-[12px] text-ink-500">{m.etaLabel}</p>
                <p className="mt-1.5 truncate text-[11.5px] font-medium text-ink-600">{m.printer.partnerName}</p>
              </button>
            );
          })}
        </div>

        <h2 className="mb-3 mt-7 text-[13px] font-semibold uppercase tracking-wide text-ink-400">Best match</h2>
        <div className="rounded-3xl border-2 border-brand-500 bg-white p-4">
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[15px] font-bold text-white"
              style={{ backgroundColor: best.printer.avatarColor }}
            >
              {best.printer.partnerName.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14.5px] font-semibold text-ink-900">{best.printer.partnerName}</p>
              <div className="mt-0.5 flex items-center gap-2 text-[12px] text-ink-500">
                <StarRating rating={best.printer.rating} size={12} />
                <span>·</span>
                <span className="inline-flex items-center gap-0.5">
                  <MapPin size={11} /> {formatKm(best.printer.distanceKm)}
                </span>
              </div>
            </div>
            <p className="shrink-0 text-[17px] font-bold text-ink-950">{formatINR(best.pricing.customerPrice)}</p>
          </div>
          <p className="mt-3 text-[12.5px] text-ink-600">{MATCH_TAG_META.best_match.blurb}</p>
          <Button fullWidth size="md" className="mt-3.5" iconRight={<ArrowRight size={16} />} onClick={() => goSelect(best.printer.id)}>
            View Best Match
          </Button>
        </div>
      </div>

      <div className="sticky bottom-20 z-30 border-t border-ink-200 bg-paper/95 px-5 py-4 backdrop-blur">
        <Button fullWidth size="lg" onClick={() => navigate('/printers')}>
          Choose My Printer
        </Button>
      </div>
    </div>
  );
}
