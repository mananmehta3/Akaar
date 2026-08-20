import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'dark';
type Size = 'md' | 'lg' | 'sm';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  icon?: ReactNode;
  iconRight?: ReactNode;
}

const variants: Record<Variant, string> = {
  primary: 'bg-brand-500 text-white active:bg-brand-600 shadow-sm',
  secondary: 'bg-ink-100 text-ink-900 active:bg-ink-200',
  outline: 'border border-ink-300 text-ink-900 bg-transparent active:bg-ink-100',
  ghost: 'bg-transparent text-ink-700 active:bg-ink-100',
  dark: 'bg-ink-950 text-white active:bg-ink-800',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-[13px] rounded-xl gap-1.5',
  md: 'h-12 px-5 text-[14.5px] rounded-2xl gap-2',
  lg: 'h-14 px-6 text-[15.5px] rounded-2xl gap-2',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  fullWidth,
  icon,
  iconRight,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center font-semibold transition-transform active:scale-[0.98] disabled:opacity-40 disabled:active:scale-100',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className
      )}
      {...rest}
    >
      {icon}
      {children}
      {iconRight}
    </button>
  );
}
