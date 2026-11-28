import { ReactNode, useEffect, useRef, useState } from 'react';

interface PaperLedgerSheetProps {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  as?: 'div' | 'section';
}

const HOLE_PITCH_PX = 34;

export default function PaperLedgerSheet({
  children,
  className = '',
  contentClassName = 'space-y-9',
  as = 'div',
}: PaperLedgerSheetProps) {
  const Component = as;
  const holesTrackRef = useRef<HTMLDivElement>(null);
  const [holeCount, setHoleCount] = useState(14);

  useEffect(() => {
    const trackEl = holesTrackRef.current;
    if (!trackEl) return;

    const updateHoleCount = () => {
      const height = trackEl.clientHeight;
      if (height <= 0) return;
      const nextCount = Math.max(3, Math.floor(height / HOLE_PITCH_PX) + 1);
      setHoleCount((prev) => (prev === nextCount ? prev : nextCount));
    };

    updateHoleCount();

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateHoleCount);
    observer.observe(trackEl);
    return () => observer.disconnect();
  }, []);

  return (
    <Component
      className={`relative overflow-hidden paper-sheet border border-line rounded-sm shadow-[0_2px_10px_rgba(37,36,34,0.06)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.3)] ${className}`}
    >
      <div
        ref={holesTrackRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-4 sm:inset-y-5 left-1.5 sm:left-2.5 flex flex-col justify-between"
      >
        {Array.from({ length: holeCount }, (_, idx) => (
          <span
            key={idx}
            className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-canvas border border-line-strong/80 shadow-[inset_0_1.5px_2.5px_rgba(37,36,34,0.18)] dark:shadow-[inset_0_1.5px_2.5px_rgba(0,0,0,0.55)] shrink-0"
          />
        ))}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-5 sm:left-8 w-[1.5px] bg-[#c94a3f]/55 dark:bg-[#e07a6e]/40"
      />

      <div className={`pl-8 sm:pl-12 pr-4 sm:pr-7 py-6 sm:py-7 ${contentClassName}`}>
        {children}
      </div>
    </Component>
  );
}
