import { Star } from 'lucide-react';

export default function StarRating({
  rating,
  size = 13,
  showValue = true,
  className,
}: {
  rating: number;
  size?: number;
  showValue?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-1 ${className ?? ''}`}>
      <Star size={size} className="fill-amber-500 text-amber-500" />
      {showValue && <span className="text-[13px] font-semibold text-ink-900">{rating.toFixed(1)}</span>}
    </span>
  );
}
