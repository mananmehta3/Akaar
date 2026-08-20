import type { ReactNode } from 'react';
import { clsx } from 'clsx';

export default function Chip({
  label,
  sublabel,
  active,
  onClick,
  className,
}: {
  label: ReactNode;
  sublabel?: ReactNode;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        'flex flex-col items-center justify-center rounded-2xl border px-3 py-2.5 text-center transition-colors active:scale-[0.98]',
        active ? 'border-brand-500 bg-brand-50 text-brand-600' : 'border-ink-200 bg-white text-ink-700',
        className
      )}
    >
      <span className="text-[13.5px] font-semibold leading-tight">{label}</span>
      {sublabel && <span className={clsx('text-[11px] leading-tight', active ? 'text-brand-500' : 'text-ink-400')}>{sublabel}</span>}
    </button>
  );
}
