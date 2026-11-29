import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import BackLink from '../components/BackLink';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import KraftEnvelopeCard, { KRAFT_DASHED_BORDER_CLASS } from '../components/KraftEnvelopeCard';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { useToast } from '../components/ToastProvider';
import ExpenseControlsBar, {
  ExpenseGroupBy,
} from '../features/expenses/components/ExpenseControlsBar';
import ExpenseLedgerList from '../features/expenses/components/ExpenseLedgerList';
import ExpenseModal from '../features/expenses/components/ExpenseModal';
import { ExpenseFilters } from '../features/expenses/expenseService';
import { deleteExpense, fetchExpenses } from '../features/expenses/expenseSlice';
import { PILLAR_APPEARANCE } from '../features/expenses/pillarAppearance';
import { useExpenseSelection } from '../features/expenses/useExpenseSelection';
import { fetchReflections } from '../features/reflections/reflectionSlice';
import { useTranslation } from '../services/i18n';
import { Expense } from '../types/models';
import {
  formatCurrency,
  formatDateDisplay,
  formatMonthYear,
  getMonthDateBounds,
  KAKEIBO_PILLARS,
  parseIsoDateParts,
} from '../utils/formatters';

type PeriodPreset = 'all' | 'this_month' | 'last_month' | 'this_year' | 'custom';

const DEFAULT_FILTERS: ExpenseFilters = {
  category: '',
  startDate: '',
  endDate: '',
  search: '',
  sortBy: 'date',
  sortOrder: 'desc',
  page: 1,
  limit: 20,
};

export default function AllExpensesPage() {
  const dispatch = useAppDispatch();
  const toast = useToast();
  const { t, currentLanguage } = useTranslation();

  const { selectedMonth, selectedYear } = useAppSelector((state) => state.plans);
  const { items: expenses, pagination, summary, loading } = useAppSelector(
    (state) => state.expenses
  );
  const reflections = useAppSelector((state) => state.reflections.items);

  const [filters, setFilters] = useState<ExpenseFilters>(DEFAULT_FILTERS);
  const [periodPreset, setPeriodPreset] = useState<PeriodPreset>('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [groupBy, setGroupBy] = useState<ExpenseGroupBy>('day');
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [duplicateExpense, setDuplicateExpense] = useState<Expense | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);
  const [deleting, setDeleting] = useState(false);

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();
  const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
  const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear;

  const completedPlanIds = useMemo(
    () =>
      new Set(
        reflections.filter((r) => r.status === 'COMPLETED').map((r) => r.monthlyPlanId)
      ),
    [reflections]
  );

  useEffect(() => {
    dispatch(fetchReflections());
  }, [dispatch]);

  const loadExpenses = useCallback(() => {
    dispatch(fetchExpenses(filters));
  }, [dispatch, filters]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) =>
        prev.search === searchInput ? prev : { ...prev, search: searchInput, page: 1 }
      );
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const {
    selectMode,
    selectedIds,
    confirmBulkDeleteOpen,
    bulkDeleting,
    setConfirmBulkDeleteOpen,
    toggleSelectMode,
    toggleSelectId,
    toggleSelectAllOnPage,
    handleBulkDelete,
  } = useExpenseSelection(completedPlanIds, loadExpenses);

  const handleFiltersChange = (patch: Partial<ExpenseFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleSelectPeriodPreset = (preset: PeriodPreset) => {
    setPeriodPreset(preset);
    if (preset === 'all') {
      handleFiltersChange({ startDate: '', endDate: '', page: 1 });
      return;
    }
    if (preset === 'this_month') {
      const { min, max } = getMonthDateBounds(currentMonth, currentYear);
      handleFiltersChange({ startDate: min, endDate: max, page: 1 });
      return;
    }
    if (preset === 'last_month') {
      const { min, max } = getMonthDateBounds(prevMonth, prevYear);
      handleFiltersChange({ startDate: min, endDate: max, page: 1 });
      return;
    }
    if (preset === 'this_year') {
      handleFiltersChange({
        startDate: `${currentYear}-01-01`,
        endDate: `${currentYear}-12-31`,
        page: 1,
      });
      return;
    }
    handleFiltersChange({
      startDate: customStartDate,
      endDate: customEndDate,
      page: 1,
    });
  };

  const handleCustomDateChange = (bound: 'start' | 'end', value: string) => {
    let nextStart = bound === 'start' ? value : customStartDate;
    let nextEnd = bound === 'end' ? value : customEndDate;
    if (nextStart && nextEnd && nextStart > nextEnd) {
      if (bound === 'start') {
        nextEnd = nextStart;
      } else {
        nextStart = nextEnd;
      }
    }
    setCustomStartDate(nextStart);
    setCustomEndDate(nextEnd);
    handleFiltersChange({ startDate: nextStart, endDate: nextEnd, page: 1 });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await dispatch(deleteExpense(deleteTarget.id));
    setDeleting(false);
    if (deleteExpense.fulfilled.match(res)) {
      toast.success(t('expenses.toastDeleted'));
      setDeleteTarget(null);
      loadExpenses();
    } else {
      toast.error(res.payload || t('expenses.errorDelete'));
    }
  };

  const handleOpenEdit = (exp: Expense) => {
    if (completedPlanIds.has(exp.monthlyPlanId)) return;
    setDuplicateExpense(null);
    setEditingExpense(exp);
  };

  const handleOpenDuplicate = (exp: Expense) => {
    if (completedPlanIds.has(exp.monthlyPlanId)) return;
    setEditingExpense(null);
    setDuplicateExpense(exp);
  };

  const handleRequestDelete = (exp: Expense) => {
    if (completedPlanIds.has(exp.monthlyPlanId)) return;
    setDeleteTarget(exp);
  };

  const modalSourceExpense = editingExpense ?? duplicateExpense;
  const modalDateParts = parseIsoDateParts(modalSourceExpense?.date);
  const modalPlanPeriod = {
    id: modalSourceExpense?.monthlyPlanId ?? '',
    month: modalDateParts?.month ?? selectedMonth,
    year: modalDateParts?.year ?? selectedYear,
  };

  const activePeriodText = (() => {
    switch (periodPreset) {
      case 'this_month':
        return formatMonthYear(currentMonth, currentYear, currentLanguage);
      case 'last_month':
        return formatMonthYear(prevMonth, prevYear, currentLanguage);
      case 'this_year':
        return String(currentYear);
      case 'custom': {
        const formattedStart = customStartDate
          ? formatDateDisplay(customStartDate, undefined, currentLanguage)
          : '';
        const formattedEnd = customEndDate
          ? formatDateDisplay(customEndDate, undefined, currentLanguage)
          : '';
        if (formattedStart && formattedEnd) {
          return `${formattedStart} – ${formattedEnd}`;
        }
        if (formattedStart) {
          return t('expenses.periodFromDate', { date: formattedStart });
        }
        if (formattedEnd) {
          return t('expenses.periodUntilDate', { date: formattedEnd });
        }
        return t('expenses.periodCustomRange');
      }
      case 'all':
      default:
        return t('expenses.periodAllTime');
    }
  })();

  const periodPresetChips: Array<{ id: PeriodPreset; labelKey: string }> = [
    { id: 'all', labelKey: 'common.all' },
    { id: 'this_month', labelKey: 'expenses.periodThisMonth' },
    { id: 'last_month', labelKey: 'expenses.periodLastMonth' },
    { id: 'this_year', labelKey: 'expenses.periodThisYear' },
    { id: 'custom', labelKey: 'expenses.periodCustom' },
  ];

  const periodLabel = formatMonthYear(selectedMonth, selectedYear, currentLanguage);
  const bulkUnit =
    selectedIds.size === 1 ? t('common.expenseSingular') : t('common.expensePlural');

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <BackLink
          to="/expenses"
          label={t('expenses.backToPeriodExpenses', { period: periodLabel })}
        />
        <div>
          <h2 className="font-serif text-2xl font-semibold text-ink">{t('expenses.allTitle')}</h2>
          <p className="text-xs text-ink-muted mt-1">{t('expenses.allSubtitle')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="space-y-3">
            <div
              role="group"
              aria-label={t('expenses.filterByPeriodAria')}
              className="flex flex-wrap items-center gap-2"
            >
              {periodPresetChips.map((chip) => {
                const active = periodPreset === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectPeriodPreset(chip.id)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-full border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-accent text-white border-accent'
                        : 'bg-surface text-ink-secondary border-line hover:bg-subtle hover:text-ink'
                    }`}
                  >
                    {t(chip.labelKey)}
                  </button>
                );
              })}
            </div>

            {periodPreset === 'custom' && (
              <div className="flex flex-wrap items-center gap-3 rounded-xl bg-surface border border-line px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <label htmlFor="all-expenses-start-date" className="text-xs text-ink-muted">
                    {t('expenses.customFrom')}
                  </label>
                  <input
                    id="all-expenses-start-date"
                    type="date"
                    value={customStartDate}
                    max={customEndDate || undefined}
                    onChange={(e) => handleCustomDateChange('start', e.target.value)}
                    className="px-2.5 py-1.5 text-xs font-mono tabular-nums bg-canvas border border-line-strong rounded-lg text-ink focus:outline-none focus:border-accent-text"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="all-expenses-end-date" className="text-xs text-ink-muted">
                    {t('expenses.customTo')}
                  </label>
                  <input
                    id="all-expenses-end-date"
                    type="date"
                    value={customEndDate}
                    min={customStartDate || undefined}
                    onChange={(e) => handleCustomDateChange('end', e.target.value)}
                    className="px-2.5 py-1.5 text-xs font-mono tabular-nums bg-canvas border border-line-strong rounded-lg text-ink focus:outline-none focus:border-accent-text"
                  />
                </div>

                {(customStartDate || customEndDate) && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomStartDate('');
                      setCustomEndDate('');
                      handleFiltersChange({ startDate: '', endDate: '', page: 1 });
                    }}
                    className="text-xs font-medium text-accent-text hover:underline ml-auto"
                  >
                    {t('expenses.clearDates')}
                  </button>
                )}
              </div>
            )}

            <ExpenseControlsBar
              filters={filters}
              searchInput={searchInput}
              groupBy={groupBy}
              selectMode={selectMode}
              selectedIds={selectedIds}
              visibleExpenses={expenses}
              completedPlanIds={completedPlanIds}
              onSearchChange={setSearchInput}
              onFiltersChange={handleFiltersChange}
              onGroupByChange={setGroupBy}
              onToggleSelectMode={toggleSelectMode}
              onToggleSelectAll={() => toggleSelectAllOnPage(expenses)}
              onRequestBulkDelete={() => setConfirmBulkDeleteOpen(true)}
            />
          </div>

          {loading ? (
            <CardSkeleton rows={6} />
          ) : expenses.length === 0 ? (
            <EmptyState
              icon={ArrowDownRight}
              title={t('expenses.noExpensesTitle')}
              description={t('expenses.noHistoricalExpenses')}
              action={
                <Link
                  to="/expenses"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-lg"
                >
                  {t('expenses.backToCurrentMonth')}
                </Link>
              }
            />
          ) : (
            <ExpenseLedgerList
              expenses={expenses}
              pagination={pagination}
              completedPlanIds={completedPlanIds}
              groupBy={groupBy}
              showPlanPeriod
              selectMode={selectMode}
              selectedIds={selectedIds}
              onToggleSelect={toggleSelectId}
              onPageChange={(nextPage) => setFilters((prev) => ({ ...prev, page: nextPage }))}
              onEdit={handleOpenEdit}
              onDelete={handleRequestDelete}
              onDuplicate={handleOpenDuplicate}
            />
          )}
        </div>

        <aside
          aria-label={t('expenses.totalSpendingFor', { period: activePeriodText })}
          className="lg:col-span-4 pt-2 lg:pt-0 lg:sticky lg:top-24"
        >
          <KraftEnvelopeCard className="space-y-4">
            <div className={`border-b border-dashed ${KRAFT_DASHED_BORDER_CLASS} pb-4 space-y-3`}>
              <div>
                <p className="text-xs text-ink-secondary">
                  {t('expenses.totalSpendingFor', { period: activePeriodText })}
                </p>
                <p className="mt-1 font-mono tabular-nums text-3xl sm:text-[32px] leading-tight font-semibold text-ink">
                  {formatCurrency(summary.totalAmount)}
                </p>
                <p className="mt-1 text-xs text-ink-muted font-mono tabular-nums">
                  {pagination.total === 1
                    ? t('expenses.entriesCountSingular', { count: pagination.total })
                    : t('expenses.entriesCountPlural', { count: pagination.total })}
                </p>
              </div>

              <div
                aria-label={t('expenses.pillarShareBarAria')}
                className="h-2.5 w-full rounded-full overflow-hidden flex bg-[#d8c7ae]/45 dark:bg-[#3a3026]"
              >
                {summary.totalAmount > 0 &&
                  KAKEIBO_PILLARS.map((pillar) => {
                    const amount = summary.byCategory[pillar.key] ?? 0;
                    if (amount <= 0) return null;
                    const widthPercent = (amount / summary.totalAmount) * 100;
                    return (
                      <div
                        key={pillar.key}
                        title={`${t(`pillars.${pillar.key}.label`)}: ${formatCurrency(amount)}`}
                        style={{ width: `${widthPercent}%` }}
                        className={`h-full transition-[width] duration-200 ${PILLAR_APPEARANCE[pillar.key].dotClass}`}
                      />
                    );
                  })}
              </div>
            </div>

            <div className="space-y-3 text-sm">
              {KAKEIBO_PILLARS.map((pillar) => {
                const amount = summary.byCategory[pillar.key] ?? 0;
                const appearance = PILLAR_APPEARANCE[pillar.key];
                return (
                  <div key={pillar.key} className="flex items-center justify-between gap-4">
                    <span className="inline-flex items-center gap-2 text-ink-secondary">
                      <span
                        aria-hidden="true"
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${appearance.dotClass}`}
                      />
                      <span>{t(`pillars.${pillar.key}.label`)}</span>
                    </span>
                    <span className="font-mono tabular-nums font-medium text-ink">
                      {formatCurrency(amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          </KraftEnvelopeCard>
        </aside>
      </div>

      {modalSourceExpense && (
        <ExpenseModal
          open={Boolean(modalSourceExpense)}
          onClose={() => {
            setEditingExpense(null);
            setDuplicateExpense(null);
          }}
          plan={modalPlanPeriod}
          expense={editingExpense}
          duplicateFrom={duplicateExpense}
          onSuccess={loadExpenses}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={t('expenses.deleteExpenseTitle')}
        message={
          deleteTarget
            ? t('expenses.deleteExpenseConfirm', {
                title: deleteTarget.title,
                amount: formatCurrency(deleteTarget.amount),
              })
            : ''
        }
        loading={deleting}
      />

      <ConfirmDialog
        open={confirmBulkDeleteOpen}
        onClose={() => setConfirmBulkDeleteOpen(false)}
        onConfirm={handleBulkDelete}
        title={t('expenses.deleteSelectedTitle')}
        message={t('expenses.deleteSelectedConfirm', {
          count: selectedIds.size,
          unit: bulkUnit,
        })}
        loading={bulkDeleting}
      />
    </div>
  );
}
