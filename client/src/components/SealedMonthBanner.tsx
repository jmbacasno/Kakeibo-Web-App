import { Link } from 'react-router-dom';
import { BookmarkCheck, X } from 'lucide-react';
import { useAuth } from '../features/auth/authQueries';
import { useDismissedBanner } from '../hooks/useDismissedBanner';
import { useTranslation } from '../services/i18n';
import { usePeriodStore } from '../stores/periodStore';
import { Button } from './ui/common';

export function getSealedMonthBannerId(
  year: number,
  month: number,
  userId?: string | null
): string {
  const period = `${year}-${String(month).padStart(2, '0')}`;
  return userId ? `sealed-month:${userId}:${period}` : `sealed-month:${period}`;
}

interface SealedMonthBannerProps {
  month: string;
  periodYear?: number;
  periodMonth?: number;
  showReflectionLink?: boolean;
}

export default function SealedMonthBanner({
  month,
  periodYear,
  periodMonth,
  showReflectionLink = true,
}: SealedMonthBannerProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const selectedYear = usePeriodStore((state) => state.selectedYear);
  const selectedMonth = usePeriodStore((state) => state.selectedMonth);

  const bannerId = getSealedMonthBannerId(
    periodYear ?? selectedYear,
    periodMonth ?? selectedMonth,
    user?.id
  );
  const { isDismissed, dismiss } = useDismissedBanner(bannerId);

  if (isDismissed) {
    return null;
  }

  return (
    <div
      role="status"
      className="w-full rounded-xl bg-surface-muted border border-line px-4 py-3 flex flex-wrap items-center justify-between gap-3"
    >
      <div className="flex items-start sm:items-center gap-2.5 text-xs text-ink-secondary min-w-[220px] flex-1">
        <BookmarkCheck className="w-4 h-4 text-accent-text shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
        <span>{t('common.sealedMonthBanner', { month })}</span>
      </div>

      <div className="flex items-center gap-2 ml-auto shrink-0">
        {showReflectionLink && (
          <Link
            to="/reflections"
            className="text-xs font-medium text-accent-text hover:underline whitespace-nowrap"
          >
            {t('common.viewReflection')}
          </Link>
        )}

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
      </div>
    </div>
  );
}
