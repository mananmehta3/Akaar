import { Check } from 'lucide-react';
import { clsx } from 'clsx';

interface Step {
  key: string;
  label: string;
  timestamp?: string;
}

export default function ProgressSteps({ steps, activeIndex }: { steps: Step[]; activeIndex: number }) {
  return (
    <div className="flex flex-col">
      {steps.map((step, i) => {
        const done = i < activeIndex;
        const active = i === activeIndex;
        const isLast = i === steps.length - 1;
        return (
          <div key={step.key} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div
                className={clsx(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                  done && 'border-trust-500 bg-trust-500 text-white',
                  active && 'border-brand-500 bg-brand-500 text-white',
                  !done && !active && 'border-ink-200 bg-white text-ink-300'
                )}
              >
                {done ? (
                  <Check size={14} strokeWidth={3} />
                ) : (
                  <span className={clsx('h-2 w-2 rounded-full', active ? 'bg-white' : 'bg-ink-200')} />
                )}
              </div>
              {!isLast && (
                <div className={clsx('w-0.5 flex-1 min-h-8', done ? 'bg-trust-500' : 'bg-ink-200')} />
              )}
            </div>
            <div className={clsx('pb-8', isLast && 'pb-0')}>
              <p className={clsx('text-[14px] font-semibold', done || active ? 'text-ink-900' : 'text-ink-400')}>
                {step.label}
              </p>
              {step.timestamp && <p className="mt-0.5 text-[12px] text-ink-500">{step.timestamp}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
