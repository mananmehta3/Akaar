import { useNavigate } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import type { MatchedPrinter, MatchTag } from '../../types';
import StarRating from '../ui/StarRating';
import TrustBadges from '../ui/TrustBadges';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { formatINR, formatKm, availabilityLabel } from '../../lib/format';
import { MATCH_TAG_META } from '../../lib/matching';

export default function PrinterCard({ match, tag }: { match: MatchedPrinter; tag?: MatchTag }) {
  const navigate = useNavigate();
  const { printer, pricing, etaLabel } = match;

  return (
    <div className="rounded-3xl border border-ink-200 bg-white p-4 shadow-card">
      {tag && (
        <div className="mb-3">
          <Badge tone="brand">{MATCH_TAG_META[tag].label}</Badge>
        </div>
      )}
      <div className="flex items-start gap-3">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[15px] font-bold text-white"
          style={{ backgroundColor: printer.avatarColor }}
        >
          {printer.partnerName.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14.5px] font-semibold text-ink-900">{printer.partnerName}</p>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-ink-500">
            <StarRating rating={printer.rating} size={12} />
            <span>·</span>
            <span>{printer.completedPrints} prints</span>
            <span>·</span>
            <span className="inline-flex items-center gap-0.5">
              <MapPin size={11} /> {formatKm(printer.distanceKm)}
            </span>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[15px] font-bold text-ink-900">{formatINR(pricing.customerPrice)}</p>
          <p className="text-[11.5px] text-ink-500">{etaLabel}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <Badge tone="neutral">{printer.model}</Badge>
        <Badge tone="neutral">{printer.materials.join(' • ')}</Badge>
        <Badge tone={printer.availability === 'available_now' ? 'trust' : 'neutral'}>
          {availabilityLabel[printer.availability]}
        </Badge>
      </div>

      <TrustBadges printer={printer} className="mt-3" />

      <Button
        variant="outline"
        fullWidth
        size="sm"
        className="mt-3.5"
        onClick={() => navigate(`/printers/${printer.id}`)}
      >
        View Printer
      </Button>
    </div>
  );
}
