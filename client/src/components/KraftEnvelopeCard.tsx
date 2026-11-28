import { ReactNode } from 'react';

interface KraftEnvelopeCardProps {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'section';
  tape?: boolean;
}

export const KRAFT_DASHED_BORDER_CLASS = 'border-[#ae9574] dark:border-[#47423b]';

export default function KraftEnvelopeCard({
  children,
  className = '',
  as = 'section',
  tape = true,
}: KraftEnvelopeCardProps) {
  const Component = as;

  return (
    <Component
      className={`relative paper-kraft border border-[#bfa888] dark:border-[#3a3630] rounded-sm p-6 pt-7 shadow-[0_2px_10px_rgba(37,36,34,0.1)] dark:shadow-[0_4px_14px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,248,235,0.05)] ${className}`}
    >
      {tape && (
        <div
          aria-hidden="true"
          className="washi-tape-red pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 -rotate-1 w-24 h-5 select-none"
        />
      )}
      {children}
    </Component>
  );
}
