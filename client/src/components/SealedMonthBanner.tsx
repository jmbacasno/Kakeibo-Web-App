import { Link } from 'react-router-dom';
import { BookmarkCheck } from 'lucide-react';
import { useTranslation } from '../services/i18n';

interface SealedMonthBannerProps {
  month: string;
  showReflectionLink?: boolean;
}

export default function SealedMonthBanner({
  month,
  showReflectionLink = true,
}: SealedMonthBannerProps) {
  const { t } = useTranslation();

  return (
    <div
      role="status"
      className="w-full rounded-xl bg-surface-muted border border-line px-4 py-3 flex flex-wrap items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2.5 text-xs text-ink-secondary min-w-0">
        <BookmarkCheck className="w-4 h-4 text-accent-text shrink-0" aria-hidden="true" />
        <span>{t('common.sealedMonthBanner', { month })}</span>
      </div>
      {showReflectionLink && (
        <Link
          to="/reflections"
          className="text-xs font-medium text-accent-text hover:underline whitespace-nowrap ml-auto"
        >
          {t('common.viewReflection')}
        </Link>
      )}
    </div>
  );
}
