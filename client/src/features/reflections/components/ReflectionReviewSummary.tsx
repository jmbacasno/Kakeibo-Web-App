import { useState } from 'react';
import { CheckCircle2, ChevronUp, Sparkles, X } from 'lucide-react';
import { KRAFT_DASHED_BORDER_CLASS } from '../../../components/KraftEnvelopeCard';
import {
  buttonVariants,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  ScrollArea,
} from '../../../components/ui/common';
import { useTranslation } from '../../../services/i18n';
import { PlanSummary, ReflectionStatus } from '../../../types/models';
import { formatCurrency } from '../../../utils/formatters';

export interface ReflectionMotivation {
  tone: 'success' | 'warning';
  text: string;
}

type TranslateFn = (key: string, params?: Record<string, string | number>) => string;

export function getReflectionMotivation(
  summary: PlanSummary,
  isSavedCompleted: boolean,
  monthName: string,
  t: TranslateFn
): ReflectionMotivation {
  if (isSavedCompleted) {
    return {
      tone: 'success',
      text: t('reflections.motivationSealed', { month: monthName }),
    };
  }

  if (summary.totalVariableExpenses <= 0) {
    return {
      tone: 'warning',
      text: t('reflections.motivationNoSpending'),
    };
  }

  const diffCents = Math.round((summary.actualSavings - summary.savingsGoal) * 100);

  if (diffCents === 0) {
    return {
      tone: 'success',
      text: t('reflections.motivationExactTarget'),
    };
  }

  if (diffCents > 0) {
    const extra = summary.actualSavings - summary.savingsGoal;
    const isLargeSurplus = summary.savingsGoal <= 0 || extra >= summary.savingsGoal * 0.1;

    return {
      tone: 'success',
      text: isLargeSurplus
        ? t('reflections.motivationLotOfSavings', { extra: formatCurrency(extra) })
        : t('reflections.motivationGoalMet'),
    };
  }

  const shortfall = summary.savingsGoal - summary.actualSavings;
  const isJustShort = summary.savingsGoal > 0 && shortfall <= summary.savingsGoal * 0.25;

  return {
    tone: 'warning',
    text: isJustShort
      ? t('reflections.motivationJustShort', { shortfall: formatCurrency(shortfall) })
      : t('reflections.motivationWellShort'),
  };
}

interface ReflectionActionButtonsProps {
  savingAction: ReflectionStatus | null;
  isSavedCompleted: boolean;
  onSave: (status: ReflectionStatus) => void;
}

function ReflectionActionButtons({
  savingAction,
  isSavedCompleted,
  onSave,
}: ReflectionActionButtonsProps) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        type="button"
        disabled={savingAction !== null}
        onClick={() => onSave('DRAFT')}
        className={`px-3 py-2.5 text-sm font-medium text-ink bg-surface/85 dark:bg-surface border ${KRAFT_DASHED_BORDER_CLASS} rounded-sm hover:bg-surface dark:hover:bg-subtle transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed`}
      >
        {savingAction === 'DRAFT'
          ? isSavedCompleted
            ? t('reflections.reopening')
            : t('common.saving')
          : isSavedCompleted
          ? t('reflections.reopenMonth')
          : t('reflections.saveDraft')}
      </button>

      <button
        type="button"
        disabled={savingAction !== null || isSavedCompleted}
        onClick={() => onSave('COMPLETED')}
        className="px-3 py-2.5 text-sm font-medium text-white bg-accent hover:bg-accent-hover rounded-sm transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {savingAction === 'COMPLETED'
          ? t('reflections.sealing')
          : t('reflections.sealMonth')}
      </button>
    </div>
  );
}

export interface ReflectionReviewContentProps {
  summary: PlanSummary;
  motivation: ReflectionMotivation;
  savingAction: ReflectionStatus | null;
  isSavedCompleted: boolean;
  onSave: (status: ReflectionStatus) => void;
  showHeading?: boolean;
}

export function ReflectionReviewContent({
  summary,
  motivation,
  savingAction,
  isSavedCompleted,
  onSave,
  showHeading = true,
}: ReflectionReviewContentProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      {showHeading && (
        <div className={`border-b border-dashed ${KRAFT_DASHED_BORDER_CLASS} pb-3`}>
          <h3 className="font-serif text-base font-semibold text-ink">
            {t('reflections.atAGlanceTitle')}
          </h3>
        </div>
      )}

      <div
        className={`space-y-3 text-sm pb-4 border-b border-dashed ${KRAFT_DASHED_BORDER_CLASS}`}
      >
        <div className="flex items-center justify-between gap-4">
          <span className="text-ink-secondary">{t('reflections.totalIncome')}</span>
          <span className="font-mono tabular-nums font-medium text-success">
            {formatCurrency(summary.totalIncome)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="text-ink-secondary">{t('reflections.fixedExpenses')}</span>
          <span className="font-mono tabular-nums font-medium text-ink">
            {formatCurrency(summary.totalFixedExpenses)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="text-ink-secondary">{t('reflections.spentAmount')}</span>
          <span className="font-mono tabular-nums font-medium text-ink">
            {formatCurrency(summary.totalVariableExpenses)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="text-ink-secondary">{t('reflections.targetSavings')}</span>
          <span className="font-mono tabular-nums font-medium text-ink">
            {formatCurrency(summary.savingsGoal)}
          </span>
        </div>

        <div
          className={`flex items-center justify-between gap-4 pt-2.5 border-t border-dashed ${KRAFT_DASHED_BORDER_CLASS}`}
        >
          <span className="font-serif font-medium text-ink">
            {t('reflections.actualSavings')}
          </span>
          <span
            className={`font-mono tabular-nums font-semibold ${
              summary.actualSavings >= summary.savingsGoal ? 'text-success' : 'text-danger'
            }`}
          >
            {formatCurrency(summary.actualSavings)}
          </span>
        </div>
      </div>

      {motivation.tone === 'success' ? (
        <div className="flex items-start gap-2.5 rounded-xs border border-dashed border-success/50 bg-success-bg/70 px-3.5 py-2.5 text-xs text-success">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{motivation.text}</p>
        </div>
      ) : (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xs border border-dashed border-warning/55 bg-warning-bg/75 px-3.5 py-2.5 text-xs text-warning"
        >
          <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{motivation.text}</p>
        </div>
      )}

      <ReflectionActionButtons
        savingAction={savingAction}
        isSavedCompleted={isSavedCompleted}
        onSave={onSave}
      />
    </div>
  );
}

export interface MobileReflectionSummaryDockProps {
  summary: PlanSummary;
  motivation: ReflectionMotivation;
  savingAction: ReflectionStatus | null;
  isSavedCompleted: boolean;
  onSave: (status: ReflectionStatus) => void;
}

export function MobileReflectionSummaryDock({
  summary,
  motivation,
  savingAction,
  isSavedCompleted,
  onSave,
}: MobileReflectionSummaryDockProps) {
  const { t } = useTranslation();
  const [detailsOpen, setDetailsOpen] = useState(false);

  const savingsColorClass =
    summary.actualSavings >= summary.savingsGoal ? 'text-success' : 'text-danger';

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-30 lg:hidden paper-kraft border-t border-[#bfa888] dark:border-[#3a3630] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_18px_rgba(37,36,34,0.12)] dark:shadow-[0_-6px_22px_rgba(0,0,0,0.45)]">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium truncate">
            <span className={`font-mono tabular-nums font-semibold ${savingsColorClass}`}>
              {formatCurrency(summary.actualSavings)}
            </span>{' '}
            <span className="text-ink-secondary">{t('reflections.savedLower')}</span>
          </p>

          <button
            type="button"
            onClick={() => setDetailsOpen(true)}
            aria-expanded={detailsOpen}
            className="inline-flex items-center gap-1 text-sm font-medium text-ink hover:text-ink-secondary transition-colors cursor-pointer shrink-0 py-0.5 px-1.5 -mr-1.5 rounded-sm"
          >
            <span>{t('plan.detailsButton')}</span>
            <ChevronUp className="w-4 h-4 text-ink-secondary" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3">
          <ReflectionActionButtons
            savingAction={savingAction}
            isSavedCompleted={isSavedCompleted}
            onSave={onSave}
          />
        </div>
      </div>

      <Drawer
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        swipeDirection="down"
        showSwipeHandle
      >
        <DrawerContent
          overlayClassName="lg:hidden"
          viewportClassName="lg:hidden"
          className="paper-kraft [--drawer-bleed-background:#d9c4a7] dark:[--drawer-bleed-background:#24221e] ring-[#bfa888] dark:ring-[#3a3630] max-h-[88dvh]"
        >
          <DrawerHeader
            className={`flex-row items-center justify-between gap-3 px-5 pt-2 pb-3 border-b border-dashed ${KRAFT_DASHED_BORDER_CLASS} text-left`}
          >
            <DrawerTitle className="font-serif text-base font-semibold text-ink">
              {t('reflections.atAGlanceTitle')}
            </DrawerTitle>
            <DrawerClose
              aria-label={t('common.closeDialog')}
              className={`${buttonVariants({ variant: 'ghost', size: 'iconSm' })} text-ink-muted hover:text-ink shrink-0`}
            >
              <X className="w-4 h-4" />
            </DrawerClose>
          </DrawerHeader>

          <ScrollArea className="flex-1 min-h-0 px-5 py-4">
            <ReflectionReviewContent
              summary={summary}
              motivation={motivation}
              savingAction={savingAction}
              isSavedCompleted={isSavedCompleted}
              onSave={(status) => {
                setDetailsOpen(false);
                onSave(status);
              }}
              showHeading={false}
            />
          </ScrollArea>
        </DrawerContent>
      </Drawer>
    </>
  );
}
