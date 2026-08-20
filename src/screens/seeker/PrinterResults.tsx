import { useMemo, useState } from 'react';
import { SlidersHorizontal, ChevronDown } from 'lucide-react';
import FlowHeader from '../../components/layout/FlowHeader';
import Chip from '../../components/ui/Chip';
import PrinterCard from '../../components/marketplace/PrinterCard';
import { findDesign } from '../../data/designs';
import { useAppStore } from '../../store/useAppStore';
import { getCompatibleMatches, tagMatches } from '../../lib/matching';
import type { MatchTag, PrinterType, AvailabilityState } from '../../types';

type SortKey = MatchTag;
const SORTS: { key: SortKey; label: string }[] = [
  { key: 'best_match', label: 'Best Match' },
  { key: 'cheapest', label: 'Cheapest' },
  { key: 'fastest', label: 'Fastest' },
  { key: 'best_rated', label: 'Best Rated' },
];

const DISTANCE_OPTIONS = [
  { label: 'Any distance', value: Infinity },
  { label: 'Under 3 km', value: 3 },
  { label: 'Under 6 km', value: 6 },
];

const RATING_OPTIONS = [
  { label: 'Any rating', value: 0 },
  { label: '4.5+', value: 4.5 },
  { label: '4.8+', value: 4.8 },
];

const AVAILABILITY_OPTIONS: { label: string; value: AvailabilityState | 'any' }[] = [
  { label: 'Any', value: 'any' },
  { label: 'Available now', value: 'available_now' },
  { label: 'Today', value: 'today' },
];

export default function PrinterResults() {
  const designs = useAppStore((s) => s.designs);
  const printers = useAppStore((s) => s.printers);
  const currentDesignId = useAppStore((s) => s.currentDesignId);
  const config = useAppStore((s) => s.config);
  const design = useMemo(() => findDesign(designs, currentDesignId), [designs, currentDesignId]);
  const matches = useMemo(() => getCompatibleMatches(design, config, printers), [design, config, printers]);
  const tags = useMemo(() => tagMatches(matches), [matches]);

  const [sort, setSort] = useState<SortKey>('best_match');
  const [showFilters, setShowFilters] = useState(false);
  const [maxDistance, setMaxDistance] = useState(Infinity);
  const [minRating, setMinRating] = useState(0);
  const [availability, setAvailability] = useState<AvailabilityState | 'any'>('any');
  const [printerType, setPrinterType] = useState<PrinterType | 'any'>('any');

  const printerTypes = useMemo(
    () => Array.from(new Set(matches.map((m) => m.printer.type))),
    [matches]
  );

  const filtered = useMemo(() => {
    let list = matches.filter(
      (m) =>
        m.printer.distanceKm <= maxDistance &&
        m.printer.rating >= minRating &&
        (availability === 'any' || m.printer.availability === availability) &&
        (printerType === 'any' || m.printer.type === printerType)
    );
    switch (sort) {
      case 'cheapest':
        list = [...list].sort((a, b) => a.pricing.customerPrice - b.pricing.customerPrice);
        break;
      case 'fastest':
        list = [...list].sort((a, b) => a.etaHours - b.etaHours);
        break;
      case 'best_rated':
        list = [...list].sort((a, b) => b.printer.rating - a.printer.rating);
        break;
      default:
        list = [...list].sort((a, b) => b.score - a.score);
    }
    return list;
  }, [matches, sort, maxDistance, minRating, availability, printerType]);

  const activeFilterCount = [
    maxDistance !== Infinity,
    minRating !== 0,
    availability !== 'any',
    printerType !== 'any',
  ].filter(Boolean).length;

  return (
    <div className="flex flex-1 flex-col">
      <FlowHeader title="Compatible Printers" subtitle={`${matches.length} near you · ${design.name}`} />

      <div className="sticky top-[65px] z-30 border-b border-ink-200 bg-paper px-5 py-3">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
          {SORTS.map((s) => (
            <button
              key={s.key}
              onClick={() => setSort(s.key)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                sort === s.key ? 'bg-ink-950 text-white' : 'bg-ink-100 text-ink-600'
              }`}
            >
              {s.label}
            </button>
          ))}
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={`ml-auto flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium ${
              activeFilterCount > 0 ? 'border-brand-500 text-brand-600' : 'border-ink-200 text-ink-600'
            }`}
          >
            <SlidersHorizontal size={13} />
            Filters
            {activeFilterCount > 0 && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-brand-500 text-[9.5px] text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="mt-3.5 space-y-3.5 border-t border-ink-100 pt-3.5">
            <div>
              <p className="mb-1.5 text-[11.5px] font-semibold text-ink-500">Distance</p>
              <div className="flex flex-wrap gap-2">
                {DISTANCE_OPTIONS.map((o) => (
                  <Chip key={o.label} label={o.label} active={maxDistance === o.value} onClick={() => setMaxDistance(o.value)} className="!py-1.5 !px-3" />
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1.5 text-[11.5px] font-semibold text-ink-500">Rating</p>
              <div className="flex flex-wrap gap-2">
                {RATING_OPTIONS.map((o) => (
                  <Chip key={o.label} label={o.label} active={minRating === o.value} onClick={() => setMinRating(o.value)} className="!py-1.5 !px-3" />
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1.5 text-[11.5px] font-semibold text-ink-500">Delivery time</p>
              <div className="flex flex-wrap gap-2">
                {AVAILABILITY_OPTIONS.map((o) => (
                  <Chip key={o.label} label={o.label} active={availability === o.value} onClick={() => setAvailability(o.value)} className="!py-1.5 !px-3" />
                ))}
              </div>
            </div>
            {printerTypes.length > 1 && (
              <div>
                <p className="mb-1.5 text-[11.5px] font-semibold text-ink-500">Printer type</p>
                <div className="flex flex-wrap gap-2">
                  <Chip label="Any" active={printerType === 'any'} onClick={() => setPrinterType('any')} className="!py-1.5 !px-3" />
                  {printerTypes.map((t) => (
                    <Chip key={t} label={t} active={printerType === t} onClick={() => setPrinterType(t)} className="!py-1.5 !px-3" />
                  ))}
                </div>
              </div>
            )}
            <button
              onClick={() => setShowFilters(false)}
              className="flex w-full items-center justify-center gap-1 pt-1 text-[12.5px] font-semibold text-ink-500"
            >
              Collapse <ChevronDown size={14} />
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 space-y-3 px-5 py-4">
        {filtered.length === 0 && (
          <p className="pt-10 text-center text-[13.5px] text-ink-500">No printers match these filters.</p>
        )}
        {filtered.map((m) => {
          const tag = (Object.entries(tags) as [MatchTag, typeof m][]).find(
            ([, tm]) => tm.printer.id === m.printer.id
          )?.[0];
          return <PrinterCard key={m.printer.id} match={m} tag={sort === 'best_match' ? tag : undefined} />;
        })}
      </div>
    </div>
  );
}
