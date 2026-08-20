import { ChevronLeft, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';

interface FlowHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  closeTo?: string;
  right?: ReactNode;
  transparent?: boolean;
}

export default function FlowHeader({ title, subtitle, onBack, closeTo, right, transparent }: FlowHeaderProps) {
  const navigate = useNavigate();
  return (
    <header
      className={`safe-top sticky top-0 z-40 flex shrink-0 items-center justify-between gap-3 px-4 pb-3 pt-4 ${
        transparent ? 'bg-transparent' : 'border-b border-ink-200 bg-paper/95 backdrop-blur'
      }`}
    >
      <button
        onClick={() => (onBack ? onBack() : navigate(-1))}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-100 text-ink-700 active:scale-95"
        aria-label="Back"
      >
        <ChevronLeft size={20} />
      </button>
      <div className="min-w-0 flex-1 text-center">
        <h1 className="truncate text-[15px] font-semibold text-ink-900">{title}</h1>
        {subtitle && <p className="truncate text-[12px] text-ink-500">{subtitle}</p>}
      </div>
      {right ? (
        right
      ) : closeTo ? (
        <button
          onClick={() => navigate(closeTo)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-100 text-ink-700 active:scale-95"
          aria-label="Close"
        >
          <X size={18} />
        </button>
      ) : (
        <div className="h-9 w-9 shrink-0" />
      )}
    </header>
  );
}
