import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from '../services/i18n';
import { Button } from './ui/common';

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (nextPage: number) => void;
}

export default function Pagination({ page, totalPages, total, onPageChange }: PaginationProps) {
  const { t } = useTranslation();

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span className="text-xs text-ink-muted font-mono tabular-nums">
        {t('common.pageOf', {
          page,
          totalPages,
          total,
          unit: total === 1 ? t('common.recordSingular') : t('common.recordPlural'),
        })}
      </span>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onPress={() => onPageChange(page - 1)}
          isDisabled={page <= 1}
          className="gap-1"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>{t('common.previous')}</span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          onPress={() => onPageChange(page + 1)}
          isDisabled={page >= totalPages}
          className="gap-1"
        >
          <span>{t('common.next')}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
}
