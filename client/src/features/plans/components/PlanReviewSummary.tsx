import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronUp,
  Copy,
  Info,
  Lock,
  Save,
  X,
} from 'lucide-react';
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
import { KakeiboCategory, SupportedCurrency } from '../../../types/models';
import { formatCurrency, getActiveCurrency } from '../../../utils/formatters';

export interface PlanPillarSegment {
  key: KakeiboCategory;
  amount: number;
  xPercent: number;
  widthPercent: number;
}

export interface PlanReviewMetrics {
  totalIncome: number;
  totalFixedExpenses: number;
  savingsGoal: number;
  availableForVariables: number;
  totalAllocated: number;
  unassigned: number;
  difference: number;
  exceedsAvailable: boolean;
  pillarSegments: PlanPillarSegment[];
  allocatedEndPercent: number;
  unallocatedPercent: number;
}

const PILLAR_FILL_CLASS: Record<KakeiboCategory, string> = {
  NEEDS: 'fill-accent-needs',
  WANTS: 'fill-accent-wants',
  CULTURE: 'fill-accent-culture',
  UNEXPECTED: 'fill-accent-unexpected',
};

function PlanAllocationBar({ metrics }: { metrics: PlanReviewMetrics }) {
  const { t } = useTranslation();

  return (
    <svg
      role="img"
      aria-label={t('plan.allocationBarAria')}
      className="block w-full h-2.5 rounded-full overflow-hidden bg-[#c7b192] dark:bg-[#38332c]"
    >
      {metrics.pillarSegments.map(
        (seg) =>
          seg.widthPercent > 0 && (
            <rect
              key={seg.key}
              x={`${seg.xPercent}%`}
              y={0}
              width={`${seg.widthPercent}%`}
              height="100%"
              className={PILLAR_FILL_CLASS[seg.key]}
            >
              <title>{`${t(`pillars.${seg.key}.label`)}: ${formatCurrency(seg.amount)}`}</title>
            </rect>
          )
      )}
      {metrics.unallocatedPercent > 0 && (
        <rect
          x={`${metrics.allocatedEndPercent}%`}
          y={0}
          width={`${metrics.unallocatedPercent}%`}
          height="100%"
          className="fill-[#c7b192] dark:fill-[#38332c]"
        >
          <title>{`${t('plan.unassigned')}: ${formatCurrency(metrics.unassigned)}`}</title>
        </rect>
      )}
    </svg>
  );
}

function PlanSaveButton({
  saving,
  isLocked,
  hasExistingPlan,
  onPressButton,
}: {
  saving: boolean;
  isLocked: boolean;
  hasExistingPlan: boolean;
  onPressButton?: () => void;
}) {
  const { t } = useTranslation();

  return (
    <button
      type={onPressButton ? 'button' : 'submit'}
      disabled={saving || isLocked}
      onClick={onPressButton}
      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-sm transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
    >
      {isLocked ? <Lock className="w-4 h-4" /> : <Save className="w-4 h-4" />}
      <span>
        {isLocked
          ? t('plan.planLockedButton')
          : saving
          ? t('plan.savingPlan')
          : hasExistingPlan
          ? t('plan.updatePlan')
          : t('plan.savePlan')}
      </span>
    </button>
  );
}

function getCurrencyUnitWord(currency: SupportedCurrency): string {
  switch (currency) {
    case 'JPY':
      return 'yen';
    case 'PHP':
      return 'peso';
    case 'EUR':
      return 'euro';
    case 'GBP':
      return 'pound';
    default:
      return 'dollar';
  }
}

type PlanStatusTone = 'neutral' | 'success' | 'warning' | 'danger';

const STATUS_TONE_CLASS: Record<PlanStatusTone, string> = {
  neutral: 'border-[#ae9574] dark:border-[#47423b] bg-surface/65 dark:bg-surface/55 text-ink-secondary',
  success: 'border-success/50 bg-success-bg/70 text-success',
  warning: 'border-warning/55 bg-warning-bg/75 text-warning',
  danger: 'border-danger/55 bg-danger-bg/75 text-danger',
};

function resolvePlanStatusCallout(
  metrics: PlanReviewMetrics,
  t: (key: string, params?: Record<string, string | number>) => string
): { tone: PlanStatusTone; text: string } {
  const isEmpty =
    metrics.totalIncome === 0 &&
    metrics.totalFixedExpenses === 0 &&
    metrics.savingsGoal === 0 &&
    metrics.totalAllocated === 0;

  if (isEmpty) {
    return { tone: 'neutral', text: t('plan.statusEmpty') };
  }

  if (metrics.totalIncome === 0) {
    return { tone: 'warning', text: t('plan.statusOverNoIncome') };
  }

  if (metrics.availableForVariables < 0) {
    return {
      tone: 'danger',
      text: t('plan.statusFixedExceedsIncome', {
        excess: formatCurrency(Math.abs(metrics.availableForVariables)),
      }),
    };
  }

  if (metrics.exceedsAvailable) {
    return {
      tone: 'warning',
      text: t('plan.statusOverWithIncome', {
        difference: formatCurrency(metrics.difference),
      }),
    };
  }

  if (metrics.totalAllocated === 0 && metrics.availableForVariables > 0) {
    return {
      tone: 'neutral',
      text: t('plan.statusReadyToAssign', {
        available: formatCurrency(metrics.availableForVariables),
      }),
    };
  }

  if (metrics.unassigned > 0) {
    return {
      tone: 'neutral',
      text: t('plan.statusSomeUnassigned', {
        unassigned: formatCurrency(metrics.unassigned),
      }),
    };
  }

  return {
    tone: 'success',
    text: t('plan.statusFullyAllocated', {
      unit: getCurrencyUnitWord(getActiveCurrency()),
    }),
  };
}

export interface PlanReviewContentProps {
  metrics: PlanReviewMetrics;
  hasExistingPlan: boolean;
  saving: boolean;
  isLocked: boolean;
  showCopyFromLastMonth: boolean;
  copyDisabled: boolean;
  copyTooltip: string;
  onCopyFromLastMonth: () => void;
  showHeading?: boolean;
  onSubmitButtonClick?: () => void;
}

export function PlanReviewContent({
  metrics,
  hasExistingPlan,
  saving,
  isLocked,
  showCopyFromLastMonth,
  copyDisabled,
  copyTooltip,
  onCopyFromLastMonth,
  showHeading = true,
  onSubmitButtonClick,
}: PlanReviewContentProps) {
  const { t } = useTranslation();
  const statusCallout = resolvePlanStatusCallout(metrics, t);
  const StatusIcon =
    statusCallout.tone === 'success'
      ? CheckCircle2
      : statusCallout.tone === 'neutral'
      ? Info
      : AlertTriangle;

  return (
    <div className="space-y-4">
      {showHeading && (
        <div className={`border-b border-dashed ${KRAFT_DASHED_BORDER_CLASS} pb-3`}>
          <h3 className="font-serif text-base font-semibold text-ink">
            {t('plan.reviewHeading')}
          </h3>
        </div>
      )}

      <div
        className={`space-y-3 text-sm pb-4 border-b border-dashed ${KRAFT_DASHED_BORDER_CLASS}`}
      >
        <div className="flex items-center justify-between gap-3">
          <span className="text-ink-secondary">{t('plan.totalIncome')}</span>
          <span className="font-mono tabular-nums font-medium text-success">
            {formatCurrency(metrics.totalIncome)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-ink-secondary">{t('plan.fixedExpenses')}</span>
          <span className="font-mono tabular-nums font-medium text-ink">
            -{formatCurrency(metrics.totalFixedExpenses)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-ink-secondary">{t('plan.savingsGoal')}</span>
          <span className="font-mono tabular-nums font-medium text-accent-text">
            -{formatCurrency(metrics.savingsGoal)}
          </span>
        </div>
        <div
          className={`flex items-center justify-between gap-3 pt-2.5 border-t border-dashed ${KRAFT_DASHED_BORDER_CLASS}`}
        >
          <span className="font-serif font-medium text-ink">
            {t('plan.availableForPillars')}
          </span>
          <span
            className={`font-mono tabular-nums font-semibold ${
              metrics.availableForVariables < 0 ? 'text-danger' : 'text-ink'
            }`}
          >
            {formatCurrency(metrics.availableForVariables)}
          </span>
        </div>
      </div>

      <div
        className={`space-y-3 pb-4 border-b border-dashed ${KRAFT_DASHED_BORDER_CLASS}`}
      >
        <PlanAllocationBar metrics={metrics} />

        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-ink-secondary">{t('plan.totalBudgeted')}</span>
            <span className="font-mono tabular-nums font-medium text-ink whitespace-nowrap">
              {formatCurrency(metrics.totalAllocated)}
            </span>
          </div>

          <div
            className={`flex items-center justify-between gap-3 pt-2 border-t border-dashed ${KRAFT_DASHED_BORDER_CLASS}`}
          >
            <span className="font-serif font-medium text-ink">
              {metrics.exceedsAvailable ? t('plan.overBy') : t('plan.unassigned')}
            </span>
            <span
              className={`font-mono tabular-nums font-semibold whitespace-nowrap ${
                metrics.exceedsAvailable
                  ? 'text-warning'
                  : metrics.unassigned > 0
                  ? 'text-success'
                  : 'text-ink-secondary'
              }`}
            >
              {formatCurrency(metrics.exceedsAvailable ? metrics.difference : metrics.unassigned)}
            </span>
          </div>
        </div>
      </div>

      <div
        role="status"
        className={`flex items-start gap-2.5 rounded-xs border border-dashed px-3.5 py-2.5 text-xs ${STATUS_TONE_CLASS[statusCallout.tone]}`}
      >
        <StatusIcon className="w-4 h-4 shrink-0 mt-0.5" />
        <p className="leading-relaxed">{statusCallout.text}</p>
      </div>

      <div className="space-y-2.5">
        {showCopyFromLastMonth && (
          <button
            type="button"
            disabled={copyDisabled}
            onClick={onCopyFromLastMonth}
            title={copyTooltip}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-ink bg-surface/85 dark:bg-surface border ${KRAFT_DASHED_BORDER_CLASS} rounded-sm hover:bg-surface dark:hover:bg-subtle transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <Copy className="w-4 h-4" />
            <span>{t('plan.copyFromLastMonth')}</span>
          </button>
        )}

        <PlanSaveButton
          saving={saving}
          isLocked={isLocked}
          hasExistingPlan={hasExistingPlan}
          onPressButton={onSubmitButtonClick}
        />
      </div>
    </div>
  );
}

export interface MobilePlanSummaryDockProps {
  metrics: PlanReviewMetrics;
  hasExistingPlan: boolean;
  saving: boolean;
  isLocked: boolean;
  showCopyFromLastMonth: boolean;
  copyDisabled: boolean;
  copyTooltip: string;
  onCopyFromLastMonth: () => void;
  onSubmitFromDrawer: () => void;
}

export function MobilePlanSummaryDock({
  metrics,
  hasExistingPlan,
  saving,
  isLocked,
  showCopyFromLastMonth,
  copyDisabled,
  copyTooltip,
  onCopyFromLastMonth,
  onSubmitFromDrawer,
}: MobilePlanSummaryDockProps) {
  const { t } = useTranslation();
  const [detailsOpen, setDetailsOpen] = useState(false);

  const unassignedColorClass = metrics.exceedsAvailable
    ? 'text-warning'
    : metrics.unassigned > 0
    ? 'text-success'
    : 'text-ink';

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-30 lg:hidden paper-kraft border-t border-[#bfa888] dark:border-[#3a3630] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_18px_rgba(37,36,34,0.12)] dark:shadow-[0_-6px_22px_rgba(0,0,0,0.45)]">
        <div className="flex items-center justify-between gap-3">
          {metrics.exceedsAvailable ? (
            <p className="text-sm font-medium truncate">
              <span className="text-ink-secondary">{t('plan.overBy')}</span>{' '}
              <span className="font-mono tabular-nums font-semibold text-warning">
                {formatCurrency(metrics.difference)}
              </span>
            </p>
          ) : (
            <p className="text-sm font-medium truncate">
              <span className={`font-mono tabular-nums font-semibold ${unassignedColorClass}`}>
                {formatCurrency(metrics.unassigned)}
              </span>{' '}
              <span className="text-ink-secondary">{t('plan.unassignedLower')}</span>
            </p>
          )}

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

        <div className="mt-2.5">
          <PlanAllocationBar metrics={metrics} />
        </div>

        <div className="mt-3">
          <PlanSaveButton
            saving={saving}
            isLocked={isLocked}
            hasExistingPlan={hasExistingPlan}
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
          <DrawerHeader className={`flex-row items-center justify-between gap-3 px-5 pt-2 pb-3 border-b border-dashed ${KRAFT_DASHED_BORDER_CLASS} text-left`}>
            <DrawerTitle className="font-serif text-base font-semibold text-ink">
              {t('plan.reviewHeading')}
            </DrawerTitle>
            <DrawerClose
              aria-label={t('common.closeDialog')}
              className={`${buttonVariants({ variant: 'ghost', size: 'iconSm' })} text-ink-muted hover:text-ink shrink-0`}
            >
              <X className="w-4 h-4" />
            </DrawerClose>
          </DrawerHeader>

          <ScrollArea className="flex-1 min-h-0 px-5 py-4">
            <PlanReviewContent
              metrics={metrics}
              hasExistingPlan={hasExistingPlan}
              saving={saving}
              isLocked={isLocked}
              showCopyFromLastMonth={showCopyFromLastMonth}
              copyDisabled={copyDisabled}
              copyTooltip={copyTooltip}
              onCopyFromLastMonth={onCopyFromLastMonth}
              showHeading={false}
              onSubmitButtonClick={() => {
                setDetailsOpen(false);
                onSubmitFromDrawer();
              }}
            />
          </ScrollArea>
        </DrawerContent>
      </Drawer>
    </>
  );
}
