import { FormEvent, useState } from 'react';
import { Lock } from 'lucide-react';
import { useToast } from '../../../components/ToastProvider';
import { getErrorMessage } from '../../../services/api';
import { useTranslation } from '../../../services/i18n';
import { Expense, KakeiboCategory, MonthlyPlan } from '../../../types/models';
import {
  getCurrencyFractionDigits,
  getDefaultDateForMonth,
  getMonthDateBounds,
  KAKEIBO_PILLARS,
} from '../../../utils/formatters';
import { useUserSettingsQuery } from '../../settings/settingsQueries';
import { useCreateExpenseMutation, useUpdateExpenseMutation } from '../expenseQueries';
import { PILLAR_APPEARANCE } from '../pillarAppearance';

export interface ExpenseFormProps {
  plan: Pick<MonthlyPlan, 'id' | 'month' | 'year'>;
  expense?: Expense | null;
  duplicateFrom?: Expense | null;
  disabled?: boolean;
  variant?: 'modal' | 'paper';
  onCancel?: () => void;
  onSuccess?: () => void;
}

const HAND_CIRCLE_SHAPES: Record<KakeiboCategory, { path: string; tiltClass: string }> = {
  NEEDS: {
    path: 'M24 12 C56 4, 134 5, 162 17 C176 24, 173 40, 148 47 C112 55, 38 52, 16 40 C5 33, 9 17, 36 10 C68 3, 114 5, 138 11',
    tiltClass: '-rotate-[0.6deg]',
  },
  WANTS: {
    path: 'M32 10 C70 4, 140 6, 165 19 C177 27, 170 42, 144 48 C108 55, 36 51, 15 39 C4 31, 10 15, 40 9 C74 4, 122 6, 144 12',
    tiltClass: 'rotate-[0.7deg]',
  },
  CULTURE: {
    path: 'M22 13 C58 5, 132 4, 160 16 C175 23, 174 38, 150 46 C116 54, 40 53, 17 41 C6 34, 8 19, 32 11 C64 3, 112 5, 136 10',
    tiltClass: 'rotate-[0.4deg]',
  },
  UNEXPECTED: {
    path: 'M28 11 C64 4, 138 6, 164 18 C176 26, 172 41, 146 47 C110 54, 38 52, 16 39 C5 31, 11 16, 38 10 C72 3, 120 6, 142 11',
    tiltClass: '-rotate-[0.5deg]',
  },
};

export default function ExpenseForm({
  plan,
  expense = null,
  duplicateFrom = null,
  disabled = false,
  variant = 'modal',
  onCancel,
  onSuccess,
}: ExpenseFormProps) {
  const toast = useToast();
  const { t, currentLanguage } = useTranslation();
  const { data: userSettings } = useUserSettingsQuery();
  const activeCurrency = userSettings?.currency || 'USD';
  const isZeroDecimal = getCurrencyFractionDigits(activeCurrency) === 0;
  const createExpenseMutation = useCreateExpenseMutation();
  const updateExpenseMutation = useUpdateExpenseMutation();

  const isEditing = Boolean(expense);
  const seed = expense ?? duplicateFrom;
  const dateBounds = getMonthDateBounds(plan.month, plan.year);

  const [category, setCategory] = useState<KakeiboCategory>(seed?.category ?? 'NEEDS');
  const [amount, setAmount] = useState(seed ? String(seed.amount) : '');
  const [title, setTitle] = useState(seed?.title ?? '');
  const [notes, setNotes] = useState(seed?.notes ?? '');
  const [date, setDate] = useState(() =>
    expense?.date
      ? expense.date.slice(0, 10)
      : getDefaultDateForMonth(plan.month, plan.year)
  );
  const [error, setError] = useState('');
  const submitting = createExpenseMutation.isPending || updateExpenseMutation.isPending;

  const isPaper = variant === 'paper';

  const inputClass = isPaper
    ? 'w-full min-w-0 px-0 py-1.5 text-sm bg-transparent border-0 border-b border-line rounded-none text-ink placeholder:text-ink-placeholder focus:outline-none focus:border-accent-text disabled:opacity-60 disabled:cursor-not-allowed'
    : 'w-full px-3.5 py-2.5 text-sm bg-surface border border-line-strong rounded-lg text-ink placeholder:text-ink-placeholder focus:outline-none focus:border-accent-text focus:ring-2 focus:ring-accent/15 disabled:opacity-60 disabled:cursor-not-allowed';

  const labelClass = isPaper
    ? 'block text-[11px] font-medium uppercase tracking-wider text-ink-muted mb-1'
    : 'block text-xs font-medium text-ink-secondary mb-1.5';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (disabled) return;
    setError('');

    const numAmount = Number(amount);
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      setError(t('expenses.errorAmountPositive'));
      return;
    }
    if (!title.trim()) {
      setError(t('expenses.errorTitleRequired'));
      return;
    }
    if (!date) {
      setError(t('expenses.errorDateRequired'));
      return;
    }

    const trimmedNotes = notes.trim();
    const normalizedNotes = trimmedNotes ? trimmedNotes : null;

    try {
      if (isEditing && expense) {
        await updateExpenseMutation.mutateAsync({
          id: expense.id,
          data: {
            category,
            amount: numAmount,
            title: title.trim(),
            notes: normalizedNotes,
            date,
          },
        });
        toast.success(t('expenses.toastUpdated'));
        onSuccess?.();
      } else {
        await createExpenseMutation.mutateAsync({
          monthlyPlanId: plan.id,
          category,
          amount: numAmount,
          title: title.trim(),
          notes: normalizedNotes,
          date,
        });
        toast.success(t('expenses.toastRecorded'));
        onSuccess?.();
      }
    } catch (err) {
      setError(
        getErrorMessage(err, isEditing ? t('expenses.errorUpdate') : t('expenses.errorRecord'))
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-sm bg-danger-bg border border-danger-line px-3.5 py-2.5 text-sm text-danger"
        >
          {error}
        </div>
      )}

      <div>
        <label htmlFor={`expense-title-${variant}`} className={labelClass}>
          {t('expenses.fieldTitle')}
        </label>
        <input
          id={`expense-title-${variant}`}
          type="text"
          maxLength={200}
          disabled={disabled}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t('expenses.titlePlaceholder')}
          className={inputClass}
          required
        />
      </div>

      <div>
        <span className={labelClass}>{t('expenses.fieldCategory')}</span>
        {isPaper ? (
          <div className="border-b border-line pb-1.5">
            <div
              role="radiogroup"
              aria-label={t('expenses.fieldCategory')}
              className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:flex xl:items-center xl:justify-between gap-x-3 gap-y-1.5 justify-items-start -mx-2.5 pt-0.5"
            >
              {KAKEIBO_PILLARS.map((pillar) => {
                const selected = category === pillar.key;
                const appearance = PILLAR_APPEARANCE[pillar.key];
                const handCircle = HAND_CIRCLE_SHAPES[pillar.key];

                return (
                  <button
                    key={pillar.key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={disabled}
                    onClick={() => setCategory(pillar.key)}
                    className={`relative inline-flex items-center justify-center px-2.5 py-1.5 bg-transparent border-0 rounded-none transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-accent-text disabled:opacity-60 disabled:cursor-not-allowed ${
                      selected
                        ? `${appearance.inkTextClass} font-semibold`
                        : 'text-ink-muted hover:text-ink-secondary font-medium'
                    }`}
                  >
                    {selected && (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 180 56"
                        preserveAspectRatio="none"
                        fill="none"
                        className={`pointer-events-none absolute inset-0 w-full h-full overflow-visible ${appearance.chipIconClass} ${handCircle.tiltClass}`}
                      >
                        <path
                          d={handCircle.path}
                          stroke="currentColor"
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          vectorEffect="non-scaling-stroke"
                          opacity="0.92"
                        />
                      </svg>
                    )}
                    <span className="relative z-10 text-sm whitespace-nowrap">
                      {t(`pillars.${pillar.key}.label`)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2">
              {KAKEIBO_PILLARS.map((pillar) => {
                const selected = category === pillar.key;
                const appearance = PILLAR_APPEARANCE[pillar.key];
                const PillarIcon = appearance.icon;

                return (
                  <button
                    key={pillar.key}
                    type="button"
                    disabled={disabled}
                    onClick={() => setCategory(pillar.key)}
                    className={`px-2.5 py-2 text-left rounded-sm border transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
                      selected
                        ? appearance.activeChipClass
                        : 'bg-surface text-ink-secondary border-line-strong hover:bg-subtle'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs sm:text-sm font-medium">
                      <PillarIcon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          selected ? '' : appearance.chipIconClass
                        }`}
                      />
                      <span className="truncate">{t(`pillars.${pillar.key}.label`)}</span>
                    </div>
                    {currentLanguage !== 'ja' && (
                      <div className="text-[11px] text-ink-muted mt-0.5 pl-5">{pillar.jp}</div>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-ink-muted mt-1.5">{t(`pillars.${category}.description`)}</p>
          </>
        )}
      </div>

      <div
        className={
          isPaper
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4'
            : 'grid grid-cols-1 sm:grid-cols-2 gap-4'
        }
      >
        <div>
          <label htmlFor={`expense-amount-${variant}`} className={labelClass}>
            {t('expenses.fieldAmount', { currency: activeCurrency })}
          </label>
          <input
            id={`expense-amount-${variant}`}
            type="number"
            step={isZeroDecimal ? '1' : '0.01'}
            min={isZeroDecimal ? '1' : '0.01'}
            disabled={disabled}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={isZeroDecimal ? '0' : '0.00'}
            className={`${inputClass} font-mono tabular-nums`}
            required
          />
        </div>

        <div>
          <label htmlFor={`expense-date-${variant}`} className={labelClass}>
            {t('expenses.fieldDate')}
          </label>
          <input
            id={`expense-date-${variant}`}
            type="date"
            disabled={disabled}
            value={date}
            min={dateBounds.min}
            max={dateBounds.max}
            onChange={(e) => setDate(e.target.value)}
            className={`${inputClass} font-mono tabular-nums`}
            required
          />
        </div>
      </div>

      <div>
        <label htmlFor={`expense-notes-${variant}`} className={labelClass}>
          {t('expenses.fieldNotes')}{' '}
          <span className="normal-case tracking-normal text-ink-muted">
            ({t('common.optional')})
          </span>
        </label>
        <textarea
          id={`expense-notes-${variant}`}
          rows={2}
          maxLength={2000}
          disabled={disabled}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t('expenses.notesPlaceholder')}
          className={`${inputClass} resize-y`}
        />
      </div>

      <div
        className={`flex items-center gap-2.5 pt-3.5 border-t ${
          isPaper ? 'border-dashed border-line-strong' : 'border-line'
        } ${onCancel ? 'justify-end' : 'justify-stretch'}`}
      >
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className={`px-3.5 py-2 text-sm font-medium text-ink-secondary border transition-colors ${
              isPaper
                ? 'bg-transparent border-line-strong rounded-sm hover:bg-subtle/60'
                : 'bg-surface border-line-strong rounded-lg hover:bg-subtle'
            }`}
          >
            {t('common.cancel')}
          </button>
        )}
        <button
          type="submit"
          disabled={disabled || submitting}
          className={`${onCancel ? '' : 'w-full'} inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-accent hover:bg-accent-hover transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
            isPaper ? 'rounded-sm' : 'rounded-lg'
          }`}
        >
          {disabled && <Lock className="w-4 h-4" />}
          <span>
            {disabled
              ? t('common.monthLocked')
              : submitting
              ? t('common.saving')
              : isEditing
              ? t('expenses.saveChanges')
              : t('expenses.recordExpense')}
          </span>
        </button>
      </div>
    </form>
  );
}
