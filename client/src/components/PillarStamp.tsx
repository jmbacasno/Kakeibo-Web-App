import { PILLAR_APPEARANCE } from '../features/expenses/pillarAppearance';
import { KakeiboCategory } from '../types/models';
import { cn } from '../utils/cn';

type PillarStampSize = 'sm' | 'md';

const SIZE_CLASSES: Record<PillarStampSize, string> = {
  sm: 'w-6 h-6 border-[1.5px] text-xs',
  md: 'w-9 h-9 border-2 text-base',
};

interface PillarStampProps {
  category: KakeiboCategory;
  size?: PillarStampSize;
  className?: string;
}

export default function PillarStamp({
  category,
  size = 'md',
  className,
}: PillarStampProps) {
  const appearance = PILLAR_APPEARANCE[category];

  return (
    <span
      aria-hidden="true"
      className={cn(
        'rounded-full -rotate-6 inline-flex items-center justify-center shrink-0 select-none font-stamp font-normal leading-none transition-colors',
        SIZE_CLASSES[size],
        appearance.stampClass,
        className
      )}
    >
      {appearance.kanji}
    </span>
  );
}
