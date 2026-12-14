import { useNavigate } from 'react-router-dom';
import {
  BookmarkCheck,
  Receipt,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { getNextPeriod } from '../features/dashboard/nextStep';
import { useTranslation } from '../services/i18n';
import { usePeriodStore } from '../stores/periodStore';
import { cn } from '../utils/cn';
import { getMonthNames } from '../utils/formatters';
import { Button } from './ui/common';

export type NextStepStatus =
  | 'sealed'
  | 'readyToReflect'
  | 'recording';

export interface NextStepBannerButton {
  label: string;
  onPress: () => void;
}

export interface NextStepBannerProps {
  status: NextStepStatus;
  title: string;
  text: string;
  button: NextStepBannerButton;
  className?: string;
}

interface StatusStyleConfig {
  icon: LucideIcon;
  containerClass: string;
  iconClass: string;
}

const STATUS_STYLE_MAP: Record<NextStepStatus, StatusStyleConfig> = {
  sealed: {
    icon: BookmarkCheck,
    containerClass: 'bg-surface-muted border-line',
    iconClass: 'text-accent-text',
  },
  readyToReflect: {
    icon: Sparkles,
    containerClass: 'bg-info-bg border-info-line',
    iconClass: 'text-info',
  },
  recording: {
    icon: Receipt,
    containerClass: 'bg-surface border-line',
    iconClass: 'text-accent-text',
  },
};

export default function NextStepBanner({
  status,
  title,
  text,
  button,
  className,
}: NextStepBannerProps) {
  const { icon: Icon, containerClass, iconClass } = STATUS_STYLE_MAP[status];

  return (
    <div
      role="status"
      className={cn(
        'w-full rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3',
        containerClass,
        className
      )}
    >
      <div className="flex items-start sm:items-center gap-2.5 min-w-[220px] flex-1">
        <Icon className={cn('w-4 h-4 shrink-0 mt-0.5 sm:mt-0', iconClass)} aria-hidden="true" />
        <p className="text-xs leading-relaxed text-ink-secondary">
          <span className="font-semibold text-ink">{title}</span>
          <span aria-hidden="true" className="mx-1.5 text-ink-muted">·</span>
          <span>{text}</span>
        </p>
      </div>

      <div className="flex items-center gap-2 ml-auto shrink-0">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onPress={button.onPress}
          className="bg-surface/80 hover:bg-surface whitespace-nowrap"
        >
          {button.label}
        </Button>
      </div>
    </div>
  );
}

export function SealedNextStepBanner({
  month,
  year,
  className,
}: {
  month?: number;
  year?: number;
  className?: string;
}) {
  const navigate = useNavigate();
  const { t, currentLanguage } = useTranslation();
  const selectedMonth = usePeriodStore((state) => state.selectedMonth);
  const selectedYear = usePeriodStore((state) => state.selectedYear);
  const setSelectedPeriod = usePeriodStore((state) => state.setSelectedPeriod);

  const activeMonth = month ?? selectedMonth;
  const activeYear = year ?? selectedYear;
  const nextPeriod = getNextPeriod(activeMonth, activeYear);
  const monthNames = getMonthNames(currentLanguage);
  const currentMonthName = monthNames[activeMonth - 1];
  const nextMonthName = monthNames[nextPeriod.month - 1];

  return (
    <NextStepBanner
      status="sealed"
      title={t('nextStepBanner.sealedTitle', { month: currentMonthName })}
      text={t('nextStepBanner.sealedText')}
      button={{
        label: t('nextStepBanner.sealedButton', { nextMonth: nextMonthName }),
        onPress: () => {
          setSelectedPeriod(nextPeriod);
          navigate('/plan');
        },
      }}
      className={className}
    />
  );
}
