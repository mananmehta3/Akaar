import type { ReactNode } from 'react';
import { clsx } from 'clsx';

type Tone = 'trust' | 'neutral' | 'brand' | 'amber' | 'dark';

const tones: Record<Tone, string> = {
  trust: 'bg-trust-50 text-trust-700',
  neutral: 'bg-ink-100 text-ink-600',
  brand: 'bg-brand-50 text-brand-600',
  amber: 'bg-amber-500/15 text-amber-500',
  dark: 'bg-ink-950 text-white',
};

export default function Badge({
  children,
  tone = 'neutral',
  icon,
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium leading-none',
        tones[tone],
        className
      )}
    >
      {icon}
      {children}
    </span>
  );
}
