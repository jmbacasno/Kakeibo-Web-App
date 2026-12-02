import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import FurikaeriHankoStamp from '../../../components/FurikaeriHankoStamp';
import { useTranslation } from '../../../services/i18n';
import {
  DashboardPlanSummary,
  MonthlyReflection,
  SupportedLanguage,
} from '../../../types/models';
import {
  formatCurrency,
  formatMonthYear,
  getMonthNames,
} from '../../../utils/formatters';

export interface PreviousMonthReflectionCardProps {
  previousMonthReflection: MonthlyReflection | null;
  previousMonthPlanSummary: DashboardPlanSummary | null;
  selectedMonth: number;
  selectedYear: number;
  language: SupportedLanguage;
  onOpenReflection: (month: number, year: number) => void;
}

export function PreviousMonthReflectionCard({
  previousMonthReflection,
  previousMonthPlanSummary,
  selectedMonth,
  selectedYear,
  language,
  onOpenReflection,
}: PreviousMonthReflectionCardProps) {
  const { t } = useTranslation();
  const prevMonth = selectedMonth === 1 ? 12 : selectedMonth - 1;
  const prevYear = selectedMonth === 1 ? selectedYear - 1 : selectedYear;
  const monthNames = getMonthNames(language);
  const prevMonthLabel =
    prevYear !== selectedYear
      ? formatMonthYear(prevMonth, prevYear, language)
      : monthNames[prevMonth - 1];
  const prevPeriod = formatMonthYear(prevMonth, prevYear, language);
  const improvementNote = previousMonthReflection?.improvementNote?.trim() || '';

  return (
    <article
      aria-label={t('dashboard.fromLastMonth')}
      className="paper-sheet paper-shadow border border-line rounded-sm p-5 sm:p-6 flex flex-col justify-between gap-4 h-full"
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-ink">
              {t('dashboard.fromLastMonth')}
            </h2>
            <p className="text-xs text-ink-muted mt-1">
              {t('dashboard.fromLastMonthSubtitle', { month: prevMonthLabel })}
            </p>
          </div>

          <FurikaeriHankoStamp
            sealed={previousMonthReflection?.status === 'COMPLETED'}
          />
        </div>

        <div className="paper-ruled-lines h-[84px]">
          <p
            className={`text-sm leading-[28px] line-clamp-3 ${
              improvementNote
                ? 'text-ink-secondary'
                : 'text-ink-muted italic'
            }`}
          >
            {improvementNote
              ? improvementNote
              : previousMonthReflection
              ? t('dashboard.noImprovementNote')
              : t('dashboard.noReflectionForPeriod', { period: prevPeriod })}
          </p>
        </div>

        <p className="text-xs text-ink-muted font-mono tabular-nums">
          {previousMonthPlanSummary
            ? t('dashboard.previousMonthSavings', {
                result: formatCurrency(previousMonthPlanSummary.actualSavings),
                goal: formatCurrency(previousMonthPlanSummary.savingsGoal),
              })
            : t('dashboard.noPreviousPlanSavings', { period: prevPeriod })}
        </p>
      </div>

      <div>
        <Link
          to="/reflections"
          onClick={() => onOpenReflection(prevMonth, prevYear)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink underline underline-offset-4 hover:text-accent-text transition-colors"
        >
          <span>{t('dashboard.readLastMonthsReflection')}</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
