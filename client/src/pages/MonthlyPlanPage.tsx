import { Dispatch, FormEvent, SetStateAction, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Lock,
  Save,
  X,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { CardSkeleton } from '../components/LoadingSkeleton';
import KraftEnvelopeCard, { KRAFT_DASHED_BORDER_CLASS } from '../components/KraftEnvelopeCard';
import PaperLedgerSheet from '../components/PaperLedgerSheet';
import SealedMonthBanner from '../components/SealedMonthBanner';
import { useToast } from '../components/ToastProvider';
import {
  createPlan,
  fetchCurrentPlan,
  fetchPreviousPlan,
  updatePlan,
} from '../features/plans/planSlice';
import { fetchReflections } from '../features/reflections/reflectionSlice';
import { useTranslation } from '../services/i18n';
import { KakeiboCategory, MonthlyPlan } from '../types/models';
import {
  formatAmountInput,
  formatCurrency,
  formatDateTimeDisplay,
  formatMonthYear,
  getCurrencyFractionDigits,
  getMonthNames,
  KAKEIBO_PILLARS,
  parseAmountInput,
  sanitizeAmountInput,
} from '../utils/formatters';

interface DraftLineItem {
  key: string;
  id?: number;
  label: string;
  amount: string;
}

function createEmptyDraftRow(prefix: string): DraftLineItem {
  return {
    key: `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label: '',
    amount: '',
  };
}

function isLineItemEmpty(item: DraftLineItem): boolean {
  return item.label.trim() === '' && item.amount.trim() === '';
}

function ensureTrailingEmptyRow(items: DraftLineItem[], prefix: string): DraftLineItem[] {
  const nonEmpty = items.filter((item) => !isLineItemEmpty(item));
  const last = items[items.length - 1];
  const trailingEmpty = last && isLineItemEmpty(last) ? last : createEmptyDraftRow(prefix);
  return [...nonEmpty, trailingEmpty];
}

function isLineItemComplete(item: DraftLineItem): boolean {
  if (!item.label.trim()) return false;
  const num = parseAmountInput(item.amount);
  return Number.isFinite(num) && num > 0;
}

const LEDGER_ROW_CLASS =
  'flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 py-2 border-b border-line focus-within:border-accent-text transition-colors';

const LEDGER_INPUT_CLASS =
  'w-full bg-transparent border-0 rounded-none px-0 py-1 text-sm text-ink placeholder:text-ink-placeholder focus:outline-none focus:ring-0 disabled:opacity-60 disabled:cursor-not-allowed';

const LEDGER_AMOUNT_GROUP_CLASS = 'flex items-center gap-2.5 w-full sm:w-auto shrink-0';

const LEDGER_AMOUNT_INPUT_CLASS = `${LEDGER_INPUT_CLASS} flex-1 sm:flex-none sm:w-40 font-mono tabular-nums text-right`;

const LEDGER_CLEAR_BTN_CLASS =
  'w-8 h-8 inline-flex items-center justify-center rounded-sm text-ink-muted hover:text-danger-accent hover:bg-danger-bg transition-colors shrink-0 disabled:opacity-30 disabled:pointer-events-none';

type HighlightTone = 'income' | 'fixed' | 'savings' | 'budget';

const HIGHLIGHT_TONE_CLASS: Record<HighlightTone, string> = {
  income: 'bg-[#6bd098]/32 dark:bg-[#6bd098]/22',
  fixed: 'bg-[#ef8157]/28 dark:bg-[#ef8157]/22',
  savings: 'bg-[#51bcda]/28 dark:bg-[#51bcda]/22',
  budget: 'bg-[#fbc658]/36 dark:bg-[#fbc658]/22',
};

function LedgerSubsectionHeader({
  tag,
  tone,
  heading,
  description,
}: {
  tag: string;
  tone: HighlightTone;
  heading: string;
  description: string;
}) {
  return (
    <div className="border-b border-line pb-3">
      <div className="max-w-xl">
        <span
          className={`inline-block font-hand text-lg sm:text-xl font-semibold leading-none tracking-wide text-ink px-2.5 py-1 mb-2 -rotate-[1.5deg] -skew-x-6 rounded-[4px_9px_3px_7px] ${HIGHLIGHT_TONE_CLASS[tone]}`}
        >
          {tag}
        </span>
        <h3 className="text-sm font-semibold text-ink">{heading}</h3>
        <p className="text-xs text-ink-muted mt-1 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

interface PlanLineItemsSectionProps {
  tag: string;
  tone: HighlightTone;
  heading: string;
  description: string;
  labelColumnLabel: string;
  amountColumnLabel: string;
  confirmAddAria: string;
  labelPlaceholder: string;
  amountPlaceholder: string;
  getRemoveAria: (label: string) => string;
  items: DraftLineItem[];
  isLocked: boolean;
  isZeroDecimal: boolean;
  onAddRow: () => void;
  onUpdateRow: (key: string, field: 'label' | 'amount', value: string) => void;
  onFocusAmount: (key: string) => void;
  onBlurAmount: (key: string) => void;
  onRemoveRow: (key: string) => void;
}

function PlanLineItemsSection({
  tag,
  tone,
  heading,
  description,
  labelColumnLabel,
  amountColumnLabel,
  confirmAddAria,
  labelPlaceholder,
  amountPlaceholder,
  getRemoveAria,
  items,
  isLocked,
  isZeroDecimal,
  onAddRow,
  onUpdateRow,
  onFocusAmount,
  onBlurAmount,
  onRemoveRow,
}: PlanLineItemsSectionProps) {
  return (
    <section className="space-y-3">
      <LedgerSubsectionHeader
        tag={tag}
        tone={tone}
        heading={heading}
        description={description}
      />

      <div>
        <div className="hidden sm:flex items-center gap-3 pb-2 border-b border-line">
          <span className="flex-1 min-w-0 text-xs font-medium text-ink-secondary">
            {labelColumnLabel}
          </span>
          <div className={LEDGER_AMOUNT_GROUP_CLASS}>
            <span className="sm:w-40 text-xs font-medium text-ink-secondary text-right">
              {amountColumnLabel}
            </span>
            <div className="w-8 shrink-0" aria-hidden="true" />
          </div>
        </div>

        {items.map((item, index) => {
          const isLastRow = index === items.length - 1;
          const rowComplete = isLineItemComplete(item);
          const labelInputId = `${item.key}-label`;
          const amountInputId = `${item.key}-amount`;

          return (
            <div key={item.key} className={LEDGER_ROW_CLASS}>
              <div className="flex-1 min-w-0">
                <label
                  htmlFor={labelInputId}
                  className="block sm:hidden text-xs font-medium text-ink-secondary mb-0.5"
                >
                  {labelColumnLabel}
                </label>
                <input
                  id={labelInputId}
                  type="text"
                  maxLength={120}
                  disabled={isLocked}
                  value={item.label}
                  onChange={(e) => onUpdateRow(item.key, 'label', e.target.value)}
                  placeholder={labelPlaceholder}
                  aria-label={labelColumnLabel}
                  className={LEDGER_INPUT_CLASS}
                />
              </div>

              <div className="w-full sm:w-auto">
                <label
                  htmlFor={amountInputId}
                  className="block sm:hidden text-xs font-medium text-ink-secondary mb-0.5"
                >
                  {amountColumnLabel}
                </label>
                <div className={LEDGER_AMOUNT_GROUP_CLASS}>
                  <input
                    id={amountInputId}
                    type="text"
                    inputMode="decimal"
                    disabled={isLocked}
                    value={item.amount}
                    onChange={(e) =>
                      onUpdateRow(
                        item.key,
                        'amount',
                        sanitizeAmountInput(e.target.value, !isZeroDecimal)
                      )
                    }
                    onFocus={() => onFocusAmount(item.key)}
                    onBlur={() => onBlurAmount(item.key)}
                    placeholder={amountPlaceholder}
                    aria-label={amountColumnLabel}
                    className={LEDGER_AMOUNT_INPUT_CLASS}
                  />

                  {isLastRow ? (
                    <button
                      type="button"
                      disabled={isLocked || !rowComplete}
                      onClick={onAddRow}
                      aria-label={confirmAddAria}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-sm text-accent-text bg-accent-soft hover:bg-accent-soft-hover transition-colors shrink-0 disabled:bg-transparent disabled:text-ink-muted disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => onRemoveRow(item.key)}
                      aria-label={getRemoveAria(item.label)}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-sm text-ink-muted hover:text-danger-accent hover:bg-danger-bg transition-colors shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

interface PlanEditorFormProps {
  selectedMonth: number;
  selectedYear: number;
  currentPlan: MonthlyPlan | null;
  copiedPlan: MonthlyPlan | null;
  saving: boolean;
  isLocked: boolean;
  showCopyFromLastMonth: boolean;
  copyDisabled: boolean;
  copyTooltip: string;
  onCopyFromLastMonth: () => void;
}

const BUDGET_FIELD_BY_CATEGORY: Record<
  KakeiboCategory,
  'needsBudget' | 'wantsBudget' | 'cultureBudget' | 'unexpectedBudget'
> = {
  NEEDS: 'needsBudget',
  WANTS: 'wantsBudget',
  CULTURE: 'cultureBudget',
  UNEXPECTED: 'unexpectedBudget',
};

function PlanEditorForm({
  selectedMonth,
  selectedYear,
  currentPlan,
  copiedPlan,
  saving,
  isLocked,
  showCopyFromLastMonth,
  copyDisabled,
  copyTooltip,
  onCopyFromLastMonth,
}: PlanEditorFormProps) {
  const dispatch = useAppDispatch();
  const toast = useToast();
  const { t, currentLanguage } = useTranslation();
  const activeCurrency = useAppSelector((state) => state.settings.data?.currency || 'USD');
  const fractionDigits = getCurrencyFractionDigits(activeCurrency);
  const isZeroDecimal = fractionDigits === 0;
  const seedPlan = currentPlan ?? copiedPlan;

  const [incomes, setIncomes] = useState<DraftLineItem[]>(() => {
    const existing = seedPlan?.incomes || [];
    const mapped = existing.map((inc, index) => ({
      key: currentPlan ? `inc-${inc.id}` : `copy-inc-${inc.id}-${index}`,
      id: currentPlan ? inc.id : undefined,
      label: inc.source,
      amount: formatAmountInput(inc.amount, activeCurrency),
    }));
    return [...mapped, createEmptyDraftRow('draft-inc')];
  });

  const [fixedExpenses, setFixedExpenses] = useState<DraftLineItem[]>(() => {
    const existing = seedPlan?.fixedExpenses || [];
    const mapped = existing.map((fx, index) => ({
      key: currentPlan ? `fx-${fx.id}` : `copy-fx-${fx.id}-${index}`,
      id: currentPlan ? fx.id : undefined,
      label: fx.title,
      amount: formatAmountInput(fx.amount, activeCurrency),
    }));
    return [...mapped, createEmptyDraftRow('draft-fx')];
  });

  const [savingsGoal, setSavingsGoal] = useState<string>(
    seedPlan ? formatAmountInput(seedPlan.savingsGoal ?? 0, activeCurrency) : ''
  );
  const [needsBudget, setNeedsBudget] = useState<string>(
    seedPlan ? formatAmountInput(seedPlan.needsBudget ?? 0, activeCurrency) : ''
  );
  const [wantsBudget, setWantsBudget] = useState<string>(
    seedPlan ? formatAmountInput(seedPlan.wantsBudget ?? 0, activeCurrency) : ''
  );
  const [cultureBudget, setCultureBudget] = useState<string>(
    seedPlan ? formatAmountInput(seedPlan.cultureBudget ?? 0, activeCurrency) : ''
  );
  const [unexpectedBudget, setUnexpectedBudget] = useState<string>(
    seedPlan ? formatAmountInput(seedPlan.unexpectedBudget ?? 0, activeCurrency) : ''
  );

  const [formError, setFormError] = useState('');

  const pillarValueMap: Record<KakeiboCategory, { value: string; setValue: (v: string) => void }> = {
    NEEDS: { value: needsBudget, setValue: setNeedsBudget },
    WANTS: { value: wantsBudget, setValue: setWantsBudget },
    CULTURE: { value: cultureBudget, setValue: setCultureBudget },
    UNEXPECTED: { value: unexpectedBudget, setValue: setUnexpectedBudget },
  };

  const addDraftRow = (
    setter: Dispatch<SetStateAction<DraftLineItem[]>>,
    prefix: string
  ) => {
    if (isLocked) return;
    setter((prev) => [...prev, createEmptyDraftRow(prefix)]);
  };

  const updateDraftRow = (
    setter: Dispatch<SetStateAction<DraftLineItem[]>>,
    key: string,
    field: 'label' | 'amount',
    value: string
  ) => {
    setter((prev) => prev.map((item) => (item.key === key ? { ...item, [field]: value } : item)));
  };

  const focusDraftAmount = (
    setter: Dispatch<SetStateAction<DraftLineItem[]>>,
    key: string
  ) => {
    setter((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, amount: item.amount.replace(/,/g, '') } : item
      )
    );
  };

  const blurDraftAmount = (
    setter: Dispatch<SetStateAction<DraftLineItem[]>>,
    key: string
  ) => {
    setter((prev) =>
      prev.map((item) =>
        item.key === key
          ? { ...item, amount: formatAmountInput(item.amount, activeCurrency) }
          : item
      )
    );
  };

  const removeDraftRow = (
    setter: Dispatch<SetStateAction<DraftLineItem[]>>,
    key: string
  ) => {
    if (isLocked) return;
    setter((prev) => prev.filter((item) => item.key !== key));
  };

  const reviewMetrics = useMemo(() => {
    const toCents = (v: string | number) => {
      const parsed = typeof v === 'number' ? v : parseAmountInput(String(v));
      return Math.round((Number.isFinite(parsed) ? parsed : 0) * 100);
    };
    const totalIncomeCents = incomes.reduce((sum, item) => sum + Math.max(0, toCents(item.amount)), 0);
    const totalFixedCents = fixedExpenses.reduce(
      (sum, item) => sum + Math.max(0, toCents(item.amount)),
      0
    );
    const goalCents = Math.max(0, toCents(savingsGoal));
    const availableCents = totalIncomeCents - totalFixedCents - goalCents;

    const allocatedCents =
      Math.max(0, toCents(needsBudget)) +
      Math.max(0, toCents(wantsBudget)) +
      Math.max(0, toCents(cultureBudget)) +
      Math.max(0, toCents(unexpectedBudget));

    const differenceCents = allocatedCents - availableCents;

    return {
      totalIncome: totalIncomeCents / 100,
      totalFixedExpenses: totalFixedCents / 100,
      savingsGoal: goalCents / 100,
      availableForVariables: availableCents / 100,
      totalAllocated: allocatedCents / 100,
      difference: differenceCents / 100,
      exceedsAvailable: differenceCents > 0,
    };
  }, [incomes, fixedExpenses, savingsGoal, needsBudget, wantsBudget, cultureBudget, unexpectedBudget]);

  const handleSavePlan = async (e: FormEvent) => {
    e.preventDefault();
    if (isLocked) return;
    setFormError('');

    const nonEmptyIncomes = incomes.filter((item) => !isLineItemEmpty(item));
    const nonEmptyFixedExpenses = fixedExpenses.filter((item) => !isLineItemEmpty(item));
    setIncomes((prev) => ensureTrailingEmptyRow(prev, 'draft-inc'));
    setFixedExpenses((prev) => ensureTrailingEmptyRow(prev, 'draft-fx'));

    const normalizedIncomes: Array<{ id?: number; source: string; amount: number }> = [];
    for (const item of nonEmptyIncomes) {
      const trimmedSource = item.label.trim();
      const numAmount = parseAmountInput(item.amount);
      if (!trimmedSource) {
        setFormError(t('plan.errorIncomeSourceRequired'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (!Number.isFinite(numAmount) || numAmount <= 0) {
        setFormError(t('plan.errorAmountPositive'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      normalizedIncomes.push({
        ...(item.id ? { id: item.id } : {}),
        source: trimmedSource,
        amount: Number(numAmount.toFixed(fractionDigits)),
      });
    }

    const normalizedFixedExpenses: Array<{ id?: number; title: string; amount: number }> = [];
    for (const item of nonEmptyFixedExpenses) {
      const trimmedTitle = item.label.trim();
      const numAmount = parseAmountInput(item.amount);
      if (!trimmedTitle) {
        setFormError(t('plan.errorFixedTitleRequired'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (!Number.isFinite(numAmount) || numAmount <= 0) {
        setFormError(t('plan.errorAmountPositive'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      normalizedFixedExpenses.push({
        ...(item.id ? { id: item.id } : {}),
        title: trimmedTitle,
        amount: Number(numAmount.toFixed(fractionDigits)),
      });
    }

    const parseOptionalAmount = (raw: string) =>
      raw.trim() === '' ? 0 : parseAmountInput(raw);

    const goalVal = parseOptionalAmount(savingsGoal);
    const needsVal = parseOptionalAmount(needsBudget);
    const wantsVal = parseOptionalAmount(wantsBudget);
    const cultureVal = parseOptionalAmount(cultureBudget);
    const unexpectedVal = parseOptionalAmount(unexpectedBudget);

    const checks: Array<[string, number]> = [
      [t('plan.fieldSavingsGoal'), goalVal],
      [t('plan.fieldNeedsBudget'), needsVal],
      [t('plan.fieldWantsBudget'), wantsVal],
      [t('plan.fieldCultureBudget'), cultureVal],
      [t('plan.fieldUnexpectedBudget'), unexpectedVal],
    ];

    for (const [label, val] of checks) {
      if (!Number.isFinite(val) || val < 0) {
        setFormError(t('plan.errorNonNegative', { label }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    const normalizedGoal = Number(goalVal.toFixed(fractionDigits));
    const normalizedNeeds = Number(needsVal.toFixed(fractionDigits));
    const normalizedWants = Number(wantsVal.toFixed(fractionDigits));
    const normalizedCulture = Number(cultureVal.toFixed(fractionDigits));
    const normalizedUnexpected = Number(unexpectedVal.toFixed(fractionDigits));

    const periodLabel = formatMonthYear(selectedMonth, selectedYear);

    if (currentPlan) {
      const res = await dispatch(
        updatePlan({
          id: currentPlan.id,
          data: {
            savingsGoal: normalizedGoal,
            needsBudget: normalizedNeeds,
            wantsBudget: normalizedWants,
            cultureBudget: normalizedCulture,
            unexpectedBudget: normalizedUnexpected,
            incomes: normalizedIncomes,
            fixedExpenses: normalizedFixedExpenses,
          },
        })
      );
      if (updatePlan.fulfilled.match(res)) {
        toast.success(t('plan.toastPlanUpdated', { period: periodLabel }));
      } else {
        setFormError(res.payload || t('plan.errorUpdatePlan'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      const res = await dispatch(
        createPlan({
          month: selectedMonth,
          year: selectedYear,
          savingsGoal: normalizedGoal,
          needsBudget: normalizedNeeds,
          wantsBudget: normalizedWants,
          cultureBudget: normalizedCulture,
          unexpectedBudget: normalizedUnexpected,
          incomes: normalizedIncomes.map(({ source, amount }) => ({ source, amount })),
          fixedExpenses: normalizedFixedExpenses.map(({ title, amount }) => ({ title, amount })),
        })
      );
      if (createPlan.fulfilled.match(res)) {
        toast.success(t('plan.toastPlanCreated', { period: periodLabel }));
      } else {
        setFormError(res.payload || t('plan.errorCreatePlan'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  return (
    <form
      onSubmit={handleSavePlan}
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      noValidate
    >
        <div className="lg:col-span-8 space-y-6">
          {formError && (
            <div
              role="alert"
              className="rounded-lg bg-danger-bg border border-danger-line px-4 py-3 text-sm text-danger"
            >
              {formError}
            </div>
          )}

          {/* Unified Kakeibo Ledger Paper Sheet */}
          <PaperLedgerSheet>
              {/* Income Sources */}
              <PlanLineItemsSection
                tag={t('plan.incomeTag')}
                tone="income"
                heading={t('plan.incomeHeading')}
                description={t('plan.incomeDescription')}
                labelColumnLabel={t('plan.incomeSource')}
                amountColumnLabel={t('expenses.fieldAmount', { currency: activeCurrency })}
                confirmAddAria={t('plan.confirmIncomeAria')}
                labelPlaceholder={t('plan.incomeSourcePlaceholder')}
                amountPlaceholder={isZeroDecimal ? '0' : '0.00'}
                getRemoveAria={(label) =>
                  t('plan.removeIncomeAria', { source: label || t('plan.incomeSource') })
                }
                items={incomes}
                isLocked={isLocked}
                isZeroDecimal={isZeroDecimal}
                onAddRow={() => addDraftRow(setIncomes, 'draft-inc')}
                onUpdateRow={(key, field, value) => updateDraftRow(setIncomes, key, field, value)}
                onFocusAmount={(key) => focusDraftAmount(setIncomes, key)}
                onBlurAmount={(key) => blurDraftAmount(setIncomes, key)}
                onRemoveRow={(key) => removeDraftRow(setIncomes, key)}
              />

              {/* Fixed Expenses */}
              <PlanLineItemsSection
                tag={t('plan.fixedTag')}
                tone="fixed"
                heading={t('plan.fixedHeading')}
                description={t('plan.fixedDescription')}
                labelColumnLabel={t('plan.fixedExpenseLabel')}
                amountColumnLabel={t('expenses.fieldAmount', { currency: activeCurrency })}
                confirmAddAria={t('plan.confirmFixedAria')}
                labelPlaceholder={t('plan.fixedTitlePlaceholder')}
                amountPlaceholder={isZeroDecimal ? '0' : '0.00'}
                getRemoveAria={(label) =>
                  t('plan.removeFixedAria', { title: label || t('plan.fixedExpenseLabel') })
                }
                items={fixedExpenses}
                isLocked={isLocked}
                isZeroDecimal={isZeroDecimal}
                onAddRow={() => addDraftRow(setFixedExpenses, 'draft-fx')}
                onUpdateRow={(key, field, value) =>
                  updateDraftRow(setFixedExpenses, key, field, value)
                }
                onFocusAmount={(key) => focusDraftAmount(setFixedExpenses, key)}
                onBlurAmount={(key) => blurDraftAmount(setFixedExpenses, key)}
                onRemoveRow={(key) => removeDraftRow(setFixedExpenses, key)}
              />

              {/* Savings Goal */}
              <section className="space-y-3">
                <LedgerSubsectionHeader
                  tag={t('plan.savingsTag')}
                  tone="savings"
                  heading={t('plan.savingsHeading')}
                  description={t('plan.savingsDescription')}
                />

                <div className={LEDGER_ROW_CLASS}>
                  <div className="flex-1 min-w-0">
                    <label
                      htmlFor="savings-goal"
                      className="text-sm font-medium text-ink cursor-pointer"
                    >
                      {t('plan.savingsGoalLabel', { currency: activeCurrency })}
                    </label>
                  </div>

                  <div className={LEDGER_AMOUNT_GROUP_CLASS}>
                    <input
                      id="savings-goal"
                      type="text"
                      inputMode="decimal"
                      disabled={isLocked}
                      value={savingsGoal}
                      onChange={(e) =>
                        setSavingsGoal(sanitizeAmountInput(e.target.value, !isZeroDecimal))
                      }
                      onFocus={() => setSavingsGoal((prev) => prev.replace(/,/g, ''))}
                      onBlur={() =>
                        setSavingsGoal((prev) =>
                          prev.trim() === '' ? '' : formatAmountInput(prev, activeCurrency)
                        )
                      }
                      placeholder={isZeroDecimal ? '0' : '0.00'}
                      aria-label={t('plan.fieldSavingsGoal')}
                      className={LEDGER_AMOUNT_INPUT_CLASS}
                    />
                    <button
                      type="button"
                      disabled={isLocked || savingsGoal.trim() === ''}
                      onClick={() => setSavingsGoal('')}
                      aria-label={t('plan.clearFieldAria', { label: t('plan.fieldSavingsGoal') })}
                      className={LEDGER_CLEAR_BTN_CLASS}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </section>

              {/* Four Kakeibo Pillars */}
              <section className="space-y-3">
                <LedgerSubsectionHeader
                  tag={t('plan.budgetTag')}
                  tone="budget"
                  heading={t('plan.pillarsHeading')}
                  description={t('plan.pillarsDescription')}
                />

                <div>
                  {KAKEIBO_PILLARS.map((pillar) => {
                    const fieldState = pillarValueMap[pillar.key];
                    const inputId = BUDGET_FIELD_BY_CATEGORY[pillar.key];
                    const pillarLabel = t(`pillars.${pillar.key}.label`);

                    return (
                      <div key={pillar.key} className={LEDGER_ROW_CLASS}>
                        <div className="flex-1 min-w-0">
                          <label
                            htmlFor={inputId}
                            className="text-sm font-medium text-ink cursor-pointer"
                          >
                            {pillarLabel}{' '}
                            {currentLanguage !== 'ja' && (
                              <span className="text-xs font-normal text-ink-muted">
                                · {pillar.jp}
                              </span>
                            )}
                          </label>
                          <p className="text-xs text-ink-muted mt-0.5">
                            {t(`pillars.${pillar.key}.description`)}
                          </p>
                        </div>

                        <div className={LEDGER_AMOUNT_GROUP_CLASS}>
                          <input
                            id={inputId}
                            type="text"
                            inputMode="decimal"
                            disabled={isLocked}
                            value={fieldState.value}
                            onChange={(e) =>
                              fieldState.setValue(
                                sanitizeAmountInput(e.target.value, !isZeroDecimal)
                              )
                            }
                            onFocus={() =>
                              fieldState.setValue(fieldState.value.replace(/,/g, ''))
                            }
                            onBlur={() =>
                              fieldState.setValue(
                                fieldState.value.trim() === ''
                                  ? ''
                                  : formatAmountInput(fieldState.value, activeCurrency)
                              )
                            }
                            placeholder={isZeroDecimal ? '0' : '0.00'}
                            aria-label={pillarLabel}
                            className={LEDGER_AMOUNT_INPUT_CLASS}
                          />
                          <button
                            type="button"
                            disabled={isLocked || fieldState.value.trim() === ''}
                            onClick={() => fieldState.setValue('')}
                            aria-label={t('plan.clearFieldAria', { label: pillarLabel })}
                            className={LEDGER_CLEAR_BTN_CLASS}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
          </PaperLedgerSheet>
        </div>

        {/* Review Your Plan — Kakeibo Allocation Envelope with Light Red Washi Tape */}
        <aside className="lg:col-span-4 space-y-6 pt-2 lg:pt-0 lg:sticky lg:top-24">
          <KraftEnvelopeCard className="space-y-4">
            <div className={`border-b border-dashed ${KRAFT_DASHED_BORDER_CLASS} pb-3`}>
              <h3 className="font-serif text-base font-semibold text-ink">
                {t('plan.reviewHeading')}
              </h3>
            </div>

            <div className={`space-y-3 text-sm pb-4 border-b border-dashed ${KRAFT_DASHED_BORDER_CLASS}`}>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-secondary">{t('plan.totalIncome')}</span>
                <span className="font-mono tabular-nums font-medium text-success">
                  {formatCurrency(reviewMetrics.totalIncome)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-secondary">{t('plan.fixedExpenses')}</span>
                <span className="font-mono tabular-nums font-medium text-ink">
                  -{formatCurrency(reviewMetrics.totalFixedExpenses)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-secondary">{t('plan.savingsGoal')}</span>
                <span className="font-mono tabular-nums font-medium text-accent-text">
                  -{formatCurrency(reviewMetrics.savingsGoal)}
                </span>
              </div>
              <div className={`flex items-center justify-between gap-3 pt-2.5 border-t border-dashed ${KRAFT_DASHED_BORDER_CLASS}`}>
                <span className="font-serif font-medium text-ink">
                  {t('plan.availableForPillars')}
                </span>
                <span
                  className={`font-mono tabular-nums font-semibold ${
                    reviewMetrics.availableForVariables < 0 ? 'text-danger' : 'text-ink'
                  }`}
                >
                  {formatCurrency(reviewMetrics.availableForVariables)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-secondary">{t('plan.allocatedPillars')}</span>
                <span className="font-mono tabular-nums font-medium text-ink">
                  {formatCurrency(reviewMetrics.totalAllocated)}
                </span>
              </div>
              <div className={`flex items-center justify-between gap-3 pt-2.5 border-t border-dashed ${KRAFT_DASHED_BORDER_CLASS}`}>
                <span className="font-serif font-medium text-ink">
                  {reviewMetrics.exceedsAvailable
                    ? t('plan.overAllocatedBy')
                    : t('plan.unallocatedBuffer')}
                </span>
                <span
                  className={`font-mono tabular-nums font-semibold ${
                    reviewMetrics.exceedsAvailable ? 'text-warning' : 'text-success'
                  }`}
                >
                  {formatCurrency(Math.abs(reviewMetrics.difference))}
                </span>
              </div>
            </div>

            {reviewMetrics.exceedsAvailable ? (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-xs border border-dashed border-warning/55 bg-warning-bg/75 px-3.5 py-2.5 text-xs text-warning"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  {t('plan.exceedsWarning', {
                    available: formatCurrency(reviewMetrics.availableForVariables),
                    difference: formatCurrency(reviewMetrics.difference),
                  })}
                </p>
              </div>
            ) : (
              <div className="flex items-start gap-2.5 rounded-xs border border-dashed border-success/50 bg-success-bg/70 px-3.5 py-2.5 text-xs text-success">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{t('plan.fitsBudget')}</p>
              </div>
            )}

            <div className="space-y-2.5">
              {showCopyFromLastMonth && (
                <button
                  type="button"
                  disabled={copyDisabled}
                  onClick={onCopyFromLastMonth}
                  title={copyTooltip}
                  className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-ink bg-surface/85 dark:bg-surface border ${KRAFT_DASHED_BORDER_CLASS} rounded-sm hover:bg-surface dark:hover:bg-subtle transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  <Copy className="w-4 h-4" />
                  <span>{t('plan.copyFromLastMonth')}</span>
                </button>
              )}

              <button
                type="submit"
                disabled={saving || isLocked}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLocked ? <Lock className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                <span>
                  {isLocked
                    ? t('plan.planLockedButton')
                    : saving
                    ? t('plan.savingPlan')
                    : currentPlan
                    ? t('plan.updatePlan')
                    : t('plan.savePlan')}
                </span>
              </button>
            </div>
          </KraftEnvelopeCard>
        </aside>
    </form>
  );
}

export default function MonthlyPlanPage() {
  const dispatch = useAppDispatch();
  const toast = useToast();
  const { t, currentLanguage } = useTranslation();

  const {
    selectedMonth,
    selectedYear,
    currentPlan,
    previousPlan,
    loading,
    previousPlanLoading,
    saving,
  } = useAppSelector((state) => state.plans);
  const reflections = useAppSelector((state) => state.reflections.items);

  const [copiedDraft, setCopiedDraft] = useState<{
    periodKey: string;
    plan: MonthlyPlan;
    version: number;
  } | null>(null);

  const previousMonth = selectedMonth === 1 ? 12 : selectedMonth - 1;
  const previousYear = selectedMonth === 1 ? selectedYear - 1 : selectedYear;
  const periodKey = `${selectedYear}-${selectedMonth}`;
  const monthNames = getMonthNames(currentLanguage);

  useEffect(() => {
    dispatch(fetchCurrentPlan({ month: selectedMonth, year: selectedYear }));
    dispatch(fetchPreviousPlan({ month: previousMonth, year: previousYear }));
    dispatch(fetchReflections());
  }, [dispatch, selectedMonth, selectedYear, previousMonth, previousYear]);

  const isPeriodMismatch = Boolean(
    currentPlan && (currentPlan.month !== selectedMonth || currentPlan.year !== selectedYear)
  );
  const activePlan = isPeriodMismatch ? null : currentPlan;
  const activePreviousPlan =
    previousPlan && previousPlan.month === previousMonth && previousPlan.year === previousYear
      ? previousPlan
      : null;
  const activeCopiedPlan =
    !activePlan && copiedDraft?.periodKey === periodKey ? copiedDraft.plan : null;

  const activeReflection = activePlan
    ? reflections.find((r) => r.monthlyPlanId === activePlan.id) ?? null
    : null;
  const isPlanLocked = activeReflection?.status === 'COMPLETED';

  const handleCopyFromLastMonth = () => {
    if (activePlan || !activePreviousPlan) return;
    setCopiedDraft((prev) => ({
      periodKey,
      plan: activePreviousPlan,
      version: (prev?.version ?? 0) + 1,
    }));
    toast.success(
      t('plan.copiedToast', { period: formatMonthYear(previousMonth, previousYear) })
    );
  };

  const prevPeriodLabel = formatMonthYear(previousMonth, previousYear);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-ink">
          {t('plan.title', { period: formatMonthYear(selectedMonth, selectedYear) })}
        </h2>
        <p className="text-xs text-ink-muted mt-1">
          {activePlan && activePlan.updatedAt
            ? t('plan.editingSubtitle', { date: formatDateTimeDisplay(activePlan.updatedAt) })
            : t('plan.newSubtitle')}
        </p>
      </div>

      {!loading && !isPeriodMismatch && isPlanLocked && (
        <SealedMonthBanner month={monthNames[(activePlan?.month ?? selectedMonth) - 1]} />
      )}

      {loading || isPeriodMismatch ? (
        <CardSkeleton rows={6} />
      ) : (
        <PlanEditorForm
          key={`${selectedYear}-${selectedMonth}-${activePlan?.id || (activeCopiedPlan ? `copy-${copiedDraft?.version}` : 'new')}-${activePlan?.updatedAt || ''}-${activePlan?.incomes.length ?? 0}-${activePlan?.fixedExpenses.length ?? 0}`}
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
          currentPlan={activePlan}
          copiedPlan={activeCopiedPlan}
          saving={saving}
          isLocked={isPlanLocked}
          showCopyFromLastMonth={!activePlan}
          copyDisabled={previousPlanLoading || !activePreviousPlan}
          copyTooltip={
            activePreviousPlan
              ? t('plan.copyTooltip', { period: prevPeriodLabel })
              : t('plan.noPreviousPlanTooltip', { period: prevPeriodLabel })
          }
          onCopyFromLastMonth={handleCopyFromLastMonth}
        />
      )}
    </div>
  );
}
