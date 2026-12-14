import { useNavigate } from 'react-router-dom';
import {
  BookOpenCheck,
  BookmarkCheck,
  Receipt,
  Sparkles,
  X,
  type LucideIcon,
} from 'lucide-react';
import { getNextPeriod } from '../features/dashboard/nextStep';
import { useDismissedBanner } from '../hooks/useDismissedBanner';
import { useTranslation } from '../services/i18n';
import { usePeriodStore } from '../stores/periodStore';
import { cn } from '../utils/cn';
import { getMonthNames } from '../utils/formatters';
import { Button } from './ui/common';

export type NextStepStatus =
  | 'reflectLastMonth'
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
  isDismissable: boolean;
  bannerId?: string | null;
  className?: string;
}

interface StatusStyleConfig {
  icon: LucideIcon;
  containerClass: string;
  iconClass: string;
}

const STATUS_STYLE_MAP: Record<NextStepStatus, StatusStyleConfig> = {
  reflectLastMonth: {
    icon: BookOpenCheck,
    containerClass: 'bg-warning-bg border-warning-line',
    iconClass: 'text-warning',
  },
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

export function getNextStepBannerId(
  status: NextStepStatus,
  year: number,
  month: number,
  userId?: string | null
): string {
  const period = `${year}-${String(month).padStart(2, '0')}`;
  return userId
    ? `next-step:${status}:${userId}:${period}`
    : `next-step:${status}:${period}`;
}

export default function NextStepBanner({
  status,
  title,
  text,
  button,
  isDismissable,
  bannerId,
  className,
}: NextStepBannerProps) {
  const { t } = useTranslation();
  const { isDismissed, dismiss } = useDismissedBanner(
    isDismissable ? bannerId : null
  );

  if (isDismissable && isDismissed) {
    return null;
  }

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

        {isDismissable && (
          <Button
            type="button"
            variant="ghost"
            size="iconSm"
            onPress={dismiss}
            aria-label={t('common.dismissBanner')}
            className="text-ink-muted hover:text-ink -mr-1"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </Button>
        )}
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
      isDismissable={false}
      className={className}
    />
  );
}
