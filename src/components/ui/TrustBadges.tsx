import { ShieldCheck, Award, Clock3 } from 'lucide-react';
import type { Printer } from '../../types';

export default function TrustBadges({ printer, className }: { printer: Printer; className?: string }) {
  return (
    <div className={`flex flex-wrap gap-2 ${className ?? ''}`}>
      {printer.verified && (
        <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-trust-600">
          <ShieldCheck size={13} /> Verified Printer
        </span>
      )}
      {printer.completedPrints >= 100 && (
        <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-trust-600">
          <Award size={13} /> 100+ Prints
        </span>
      )}
      <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-trust-600">
        <Clock3 size={13} /> {printer.onTimePct}% On-Time
      </span>
    </div>
  );
}
