import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Box as BoxIcon, ChevronRight } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import StarRating from '../../components/ui/StarRating';
import Badge from '../../components/ui/Badge';
import { formatKm } from '../../lib/format';
import type { DesignCategory } from '../../types';

const CATEGORIES: (DesignCategory | 'All')[] = [
  'All',
  'Prototypes',
  'Miniatures',
  'Replacement Parts',
  'Custom Gifts',
  'Engineering Parts',
];

export default function Discover() {
  const navigate = useNavigate();
  const setDesign = useAppStore((s) => s.setDesign);
  const designs = useAppStore((s) => s.designs);
  const printers = useAppStore((s) => s.printers);
  const currentUser = useAuthStore((s) => s.currentUser);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');

  const myDesigns = designs.filter((d) => !d.isDemo && d.uploadedBy === currentUser?.id);
  const demoDesigns = designs.filter((d) => d.isDemo);
  const filtered = category === 'All' ? demoDesigns : demoDesigns.filter((d) => d.category === category);
  const topPrinters = [...printers].sort((a, b) => b.rating - a.rating).slice(0, 4);

  const openDesign = (id: string) => {
    setDesign(id);
    navigate(`/design/${id}`);
  };

  return (
    <div className="flex flex-1 flex-col pb-6">
      <header className="safe-top shrink-0 px-5 pb-2 pt-6">
        <h1 className="text-[22px] font-bold text-ink-950">Discover</h1>
        <p className="mt-0.5 text-[13px] text-ink-500">Browse your designs, samples and top-rated sellers.</p>
        <div className="mt-3 flex items-center gap-2 rounded-2xl border border-ink-200 bg-white px-3.5 py-2.5">
          <Search size={16} className="text-ink-400" />
          <span className="text-[13px] text-ink-400">Search designs, printers, materials…</span>
        </div>
      </header>

      {myDesigns.length > 0 && (
        <button
          onClick={() => navigate('/my-designs')}
          className="mx-5 mt-5 flex items-center gap-3 rounded-2xl border border-ink-200 bg-white p-3.5 text-left active:scale-[0.98]"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink-50 text-ink-700">
            <BoxIcon size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13.5px] font-semibold text-ink-900">My Designs</p>
            <p className="text-[11.5px] text-ink-500">
              {myDesigns.length} uploaded · rename, delete, or reuse them
            </p>
          </div>
          <ChevronRight size={16} className="shrink-0 text-ink-300" />
        </button>
      )}

      <div className="no-scrollbar mt-5 flex shrink-0 gap-2 overflow-x-auto px-5 pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium ${
              category === c ? 'bg-ink-950 text-white' : 'bg-ink-100 text-ink-600'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <h2 className="mb-2.5 mt-5 px-5 text-[13px] font-semibold uppercase tracking-wide text-ink-400">
        Sample designs
      </h2>
      <div className="grid grid-cols-2 gap-3 px-5">
        {filtered.map((d) => (
          <button
            key={d.id}
            onClick={() => openDesign(d.id)}
            className="flex flex-col items-start gap-2 rounded-2xl border border-ink-200 bg-white p-3.5 text-left active:scale-[0.98]"
          >
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ backgroundColor: `${d.accentColor}1A`, color: d.accentColor }}
            >
              <BoxIcon size={18} />
            </div>
            <div>
              <p className="text-[13px] font-semibold text-ink-900">{d.name}</p>
              <p className="text-[11px] text-ink-500">{d.category}</p>
            </div>
          </button>
        ))}
      </div>

      <h2 className="mb-2.5 mt-6 px-5 text-[13px] font-semibold uppercase tracking-wide text-ink-400">
        Top-rated printer partners
      </h2>
      <div className="space-y-2.5 px-5">
        {topPrinters.map((p) => (
          <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-ink-200 bg-white p-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-white"
              style={{ backgroundColor: p.avatarColor }}
            >
              {p.partnerName.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-semibold text-ink-900">{p.partnerName}</p>
              <div className="mt-0.5 flex items-center gap-2 text-[11.5px] text-ink-500">
                <StarRating rating={p.rating} size={11} />
                <span>·</span>
                <span>{formatKm(p.distanceKm)}</span>
              </div>
            </div>
            <Badge tone="neutral">{p.model}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
