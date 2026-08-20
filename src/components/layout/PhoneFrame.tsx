import { useEffect, useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

export default function PhoneFrame({ children }: { children: ReactNode }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="min-h-dvh w-full bg-ink-200 md:flex md:items-center md:justify-center md:py-8">
      <div
        className="relative mx-auto flex h-dvh w-full flex-col overflow-hidden bg-paper md:h-[844px] md:w-[390px] md:rounded-[2.75rem] md:border-[6px] md:border-ink-950 md:shadow-pop"
      >
        <div className="pointer-events-none z-50 hidden h-7 shrink-0 items-center justify-center bg-paper md:flex">
          <div className="h-5 w-28 rounded-full bg-ink-950" />
        </div>
        <div ref={scrollRef} className="no-scrollbar flex flex-1 flex-col overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
