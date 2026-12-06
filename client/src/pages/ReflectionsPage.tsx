import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarRange, CheckCircle2, Sparkles } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import FurikaeriHankoStamp from '../components/FurikaeriHankoStamp';
import { CardSkeleton } from '../components/LoadingSkeleton';
import KraftEnvelopeCard, { KRAFT_DASHED_BORDER_CLASS } from '../components/KraftEnvelopeCard';
import PaperLedgerSheet from '../components/PaperLedgerSheet';
import SealedMonthBanner, { getSealedMonthBannerId } from '../components/SealedMonthBanner';
import { useToast } from '../components/ToastProvider';
import { useAuth } from '../features/auth/authQueries';
import { useCurrentPlanQuery, usePlanSummaryQuery } from '../features/plans/planQueries';
import { KAKEIBO_REFLECTION_QUESTIONS } from '../features/reflections/constants';
import {
  useCreateReflectionMutation,
  useReflectionsQuery,
  useUpdateReflectionMutation,
} from '../features/reflections/reflectionQueries';
import { useDismissedBanner } from '../hooks/useDismissedBanner';
import { getErrorMessage } from '../services/api';
import { useTranslation } from '../services/i18n';
import { usePeriodStore } from '../stores/periodStore';
import {
  MonthlyPlan,
  MonthlyReflection,
  PlanSummary,
  ReflectionStatus,
} from '../types/models';
import {
  formatCurrency,
  formatMonthYear,
  getMonthNames,
} from '../utils/formatters';

function SealingStampOverlay() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-scrim/25 hanko-overlay-fade"
    >
      <div className="relative flex items-center justify-center">
        <span className="absolute inset-0 rounded-xl border-2 border-[#c94a3f]/60 dark:border-[#e07a6e]/60 hanko-ink-ring" />
        <div className="relative inline-flex items-center justify-center px-8 py-4 sm:px-10 sm:py-5 rounded-xl border-[4px] border-[#c94a3f] dark:border-[#e07a6e] bg-[#fffef9]/96 dark:bg-[#1e1d1a]/96 text-[#c94a3f] dark:text-[#e07a6e] hanko-stamp-press">
          <span className="absolute inset-2 rounded-lg border-[1.5px] border-[#c94a3f]/50 dark:border-[#e07a6e]/50" />
          <span className="font-stamp text-3xl sm:text-4xl font-normal tracking-[0.18em] pl-[0.18em] leading-none select-none">
            振り返り済
          </span>
        </div>
      </div>
    </div>
  );
}

interface AutoGrowRuledTextareaProps {
  id: string;
  value: string;
  disabled: boolean;
  placeholder: string;
  onChange: (value: string) => void;
}

const RULED_LINE_HEIGHT_PX = 28;
const DEFAULT_RULED_LINES = 3;

function AutoGrowRuledTextarea({
  id,
  value,
  disabled,
  placeholder,
  onChange,
}: AutoGrowRuledTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    const minHeight = RULED_LINE_HEIGHT_PX * DEFAULT_RULED_LINES;
    el.style.height = `${minHeight}px`;
    const nextHeight = Math.max(minHeight, el.scrollHeight);
    const snappedHeight = Math.ceil(nextHeight / RULED_LINE_HEIGHT_PX) * RULED_LINE_HEIGHT_PX;
    el.style.height = `${snappedHeight}px`;
  }, []);

  useLayoutEffect(() => {
    adjustHeight();
  }, [value, adjustHeight]);

  useEffect(() => {
    let cancelled = false;
    window.addEventListener('resize', adjustHeight);
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) adjustHeight();
      });
    }
    return () => {
      cancelled = true;
      window.removeEventListener('resize', adjustHeight);
    };
  }, [adjustHeight]);

  return (
    <textarea
      ref={textareaRef}
      id={id}
      rows={DEFAULT_RULED_LINES}
      maxLength={10000}
      disabled={disabled}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full paper-ruled-textarea border-0 rounded-none resize-none overflow-hidden text-sm leading-[28px] text-ink placeholder:text-ink-placeholder focus:outline-none focus:ring-0 disabled:opacity-65 disabled:cursor-not-allowed"
    />
  );
}

interface ReflectionWorkspaceProps {
  currentPlan: MonthlyPlan;
  summary: PlanSummary;
  currentReflection: MonthlyReflection | null;
  monthName: string;
  onMonthSealed: () => void;
  onMonthReopened: () => void;
}

function ReflectionWorkspace({
  currentPlan,
  summary,
  currentReflection,
  monthName,
  onMonthSealed,
  onMonthReopened,
}: ReflectionWorkspaceProps) {
  const toast = useToast();
  const { t } = useTranslation();
  const createReflectionMutation = useCreateReflectionMutation();
  const updateReflectionMutation = useUpdateReflectionMutation();

  const [incomeNote, setIncomeNote] = useState(currentReflection?.incomeNote ?? '');
  const [savingsNote, setSavingsNote] = useState(currentReflection?.savingsNote ?? '');
  const [spendingNote, setSpendingNote] = useState(currentReflection?.spendingNote ?? '');
  const [improvementNote, setImprovementNote] = useState(currentReflection?.improvementNote ?? '');
  const [formError, setFormError] = useState('');
  const [savingAction, setSavingAction] = useState<ReflectionStatus | null>(null);

  const noteState = {
    incomeNote: { value: incomeNote, setValue: setIncomeNote },
    savingsNote: { value: savingsNote, setValue: setSavingsNote },
    spendingNote: { value: spendingNote, setValue: setSpendingNote },
    improvementNote: { value: improvementNote, setValue: setImprovementNote },
  };

  const isSavedCompleted = currentReflection?.status === 'COMPLETED';

  const motivation = isSavedCompleted
    ? { tone: 'success' as const, text: t('reflections.motivationSealed') }
    : summary.savingsGoal > 0 && summary.actualSavings >= summary.savingsGoal
    ? { tone: 'success' as const, text: t('reflections.motivationGoalMet') }
    : summary.savingsGoal === 0 && summary.actualSavings >= 0
    ? { tone: 'success' as const, text: t('reflections.motivationPositive') }
    : { tone: 'warning' as const, text: t('reflections.motivationEncourage') };

  const handleSave = async (targetStatus: ReflectionStatus) => {
    if (savingAction !== null) return;
    setFormError('');

    const payload = {
      status: targetStatus,
      incomeNote: incomeNote.trim() || null,
      savingsNote: savingsNote.trim() || null,
      spendingNote: spendingNote.trim() || null,
      improvementNote: improvementNote.trim() || null,
    };

    const hasAnyNote = Boolean(
      payload.incomeNote || payload.savingsNote || payload.spendingNote || payload.improvementNote
    );

    if (!hasAnyNote && targetStatus === 'DRAFT' && !isSavedCompleted) {
      setFormError(t('reflections.errorEmptyDraft'));
      return;
    }

    setSavingAction(targetStatus);
    try {
      if (currentReflection) {
        await updateReflectionMutation.mutateAsync({
          id: currentReflection.id,
          ...payload,
        });
        if (targetStatus === 'COMPLETED') {
          onMonthSealed();
        } else if (isSavedCompleted) {
          onMonthReopened();
        }
        toast.success(
          targetStatus === 'COMPLETED'
            ? t('reflections.toastCompleted')
            : isSavedCompleted
            ? t('reflections.toastReopened')
            : t('reflections.toastUpdated')
        );
      } else {
        await createReflectionMutation.mutateAsync({
          monthlyPlanId: currentPlan.id,
          ...payload,
        });
        if (targetStatus === 'COMPLETED') {
          onMonthSealed();
        }
        toast.success(
          targetStatus === 'COMPLETED' ? t('reflections.toastCompleted') : t('reflections.toastSaved')
        );
      }
    } catch (err) {
      setFormError(
        getErrorMessage(err, currentReflection ? t('reflections.errorUpdate') : t('reflections.errorSave'))
      );
    } finally {
      setSavingAction(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Four quiet questions on paper sheet */}
      <PaperLedgerSheet
        as="section"
        className="lg:col-span-8"
        contentClassName="space-y-6"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-lg font-semibold text-ink">
              {t('reflections.cardTitle', { month: monthName })}
            </h3>
            <p className="text-xs text-ink-muted mt-1">{t('reflections.cardSubtitle')}</p>
          </div>

          <FurikaeriHankoStamp sealed={isSavedCompleted} />
        </div>

        {formError && (
          <div
            role="alert"
            className="rounded-lg bg-danger-bg border border-danger-line px-3.5 py-2.5 text-sm text-danger"
          >
            {formError}
          </div>
        )}

        <div className="space-y-6">
          {KAKEIBO_REFLECTION_QUESTIONS.map((item, idx) => {
            const state = noteState[item.key];
            const fieldId = `reflection-${item.key}`;
            return (
              <div key={item.key} className="space-y-2">
                <label htmlFor={fieldId} className="block text-sm font-medium text-ink">
                  <span className="text-ink-muted mr-1.5 font-mono text-xs tabular-nums">
                    {idx + 1}.
                  </span>
                  {t(item.questionKey)}
                </label>
                <AutoGrowRuledTextarea
                  id={fieldId}
                  value={state.value}
                  disabled={isSavedCompleted}
                  placeholder={t(item.placeholderKey)}
                  onChange={state.setValue}
                />
              </div>
            );
          })}
        </div>
      </PaperLedgerSheet>

      {/* Right: Summary, motivational note, and Draft / Seal actions inside one Kraft envelope */}
      <aside className="lg:col-span-4 pt-2 lg:pt-0 lg:sticky lg:top-24">
        <KraftEnvelopeCard className="space-y-4">
          <div className={`border-b border-dashed ${KRAFT_DASHED_BORDER_CLASS} pb-3`}>
            <h3 className="font-serif text-base font-semibold text-ink">
              {t('reflections.atAGlanceTitle')}
            </h3>
          </div>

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

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={savingAction !== null}
              onClick={() => handleSave('DRAFT')}
              className={`px-3 py-2.5 text-sm font-medium text-ink bg-surface/85 dark:bg-surface border ${KRAFT_DASHED_BORDER_CLASS} rounded-sm hover:bg-surface dark:hover:bg-subtle transition-colors whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed`}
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
              onClick={() => handleSave('COMPLETED')}
              className="px-3 py-2.5 text-sm font-medium text-white bg-accent hover:bg-accent-hover rounded-sm transition-colors whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {savingAction === 'COMPLETED'
                ? t('reflections.sealing')
                : t('reflections.sealMonth')}
            </button>
          </div>
        </KraftEnvelopeCard>
      </aside>
    </div>
  );
}

export default function ReflectionsPage() {
  const { t, currentLanguage } = useTranslation();
  const { user } = useAuth();

  const selectedMonth = usePeriodStore((state) => state.selectedMonth);
  const selectedYear = usePeriodStore((state) => state.selectedYear);

  const { data: activePlan = null, isPending: planLoading } = useCurrentPlanQuery(
    selectedMonth,
    selectedYear
  );
  const { data: reflections = [] } = useReflectionsQuery();
  const { data: summary = null, isPending: summaryLoading } = usePlanSummaryQuery(activePlan?.id);

  const { reset: resetSealedBanner } = useDismissedBanner(
    getSealedMonthBannerId(
      activePlan?.year ?? selectedYear,
      activePlan?.month ?? selectedMonth,
      user?.id
    )
  );

  const [stampOverlayKey, setStampOverlayKey] = useState(0);
  const [stampOverlayVisible, setStampOverlayVisible] = useState(false);

  useEffect(() => {
    if (!stampOverlayVisible) return;
    const timer = window.setTimeout(() => setStampOverlayVisible(false), 1500);
    return () => window.clearTimeout(timer);
  }, [stampOverlayVisible, stampOverlayKey]);

  const handleMonthSealed = useCallback(() => {
    resetSealedBanner();
    setStampOverlayKey((prev) => prev + 1);
    setStampOverlayVisible(true);
  }, [resetSealedBanner]);

  const handleMonthReopened = useCallback(() => {
    resetSealedBanner();
  }, [resetSealedBanner]);

  const currentReflection = activePlan
    ? reflections.find((r) => r.monthlyPlanId === activePlan.id) || null
    : null;

  const periodLabel = formatMonthYear(selectedMonth, selectedYear, currentLanguage);
  const monthNames = getMonthNames(currentLanguage);
  const monthName = activePlan
    ? monthNames[activePlan.month - 1]
    : monthNames[selectedMonth - 1];

  return (
    <div className="space-y-6">
      {stampOverlayVisible && <SealingStampOverlay key={stampOverlayKey} />}

      {!planLoading && currentReflection?.status === 'COMPLETED' && (
        <SealedMonthBanner
          month={monthName}
          periodYear={activePlan?.year ?? selectedYear}
          periodMonth={activePlan?.month ?? selectedMonth}
          showReflectionLink={false}
        />
      )}

      {planLoading || (Boolean(activePlan) && summaryLoading && !summary) ? (
        <CardSkeleton rows={5} />
      ) : !activePlan || !summary ? (
        <EmptyState
          icon={CalendarRange}
          title={t('common.noPlanForPeriod', { period: periodLabel })}
          description={t('reflections.noPlanDesc')}
          action={
            <Link
              to="/plan"
              className="inline-flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-lg"
            >
              {t('common.createMonthlyPlan')}
            </Link>
          }
        />
      ) : (
        <ReflectionWorkspace
          key={`${activePlan.id}-${currentReflection?.id || 'new'}-${currentReflection?.updatedAt || ''}-${currentReflection?.status || ''}`}
          currentPlan={activePlan}
          summary={summary}
          currentReflection={currentReflection}
          monthName={monthName}
          onMonthSealed={handleMonthSealed}
          onMonthReopened={handleMonthReopened}
        />
      )}
    </div>
  );
}
