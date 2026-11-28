import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, CalendarRange } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { CardSkeleton } from '../components/LoadingSkeleton';
import SealedMonthBanner from '../components/SealedMonthBanner';
import { useToast } from '../components/ToastProvider';
import ExpenseControlsBar, {
  ExpenseGroupBy,
} from '../features/expenses/components/ExpenseControlsBar';
import ExpenseForm from '../features/expenses/components/ExpenseForm';
import ExpenseLedgerList from '../features/expenses/components/ExpenseLedgerList';
import {
  deleteExpense,
  fetchExpenses,
  setExpenseFilters,
} from '../features/expenses/expenseSlice';
import { useExpenseSelection } from '../features/expenses/useExpenseSelection';
import { fetchCurrentPlan } from '../features/plans/planSlice';
import { fetchReflections } from '../features/reflections/reflectionSlice';
import { useTranslation } from '../services/i18n';
import { Expense } from '../types/models';
import { formatCurrency, formatMonthYear, getMonthNames } from '../utils/formatters';

export default function ExpensesPage() {
  const dispatch = useAppDispatch();
  const toast = useToast();
  const { t, currentLanguage } = useTranslation();

  const {
    selectedMonth,
    selectedYear,
    currentPlan,
    loading: planLoading,
  } = useAppSelector((state) => state.plans);
  const { items: expenses, pagination, filters, loading } = useAppSelector(
    (state) => state.expenses
  );
  const reflections = useAppSelector((state) => state.reflections.items);

  const [searchInput, setSearchInput] = useState(filters.search);
  const [groupBy, setGroupBy] = useState<ExpenseGroupBy>('day');
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [duplicateExpense, setDuplicateExpense] = useState<Expense | null>(null);
  const [formResetVersion, setFormResetVersion] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);
  const [deleting, setDeleting] = useState(false);

  const expenseSlipRef = useRef<HTMLElement>(null);

  const isPeriodMismatch = Boolean(
    currentPlan && (currentPlan.month !== selectedMonth || currentPlan.year !== selectedYear)
  );
  const activePlan = isPeriodMismatch ? null : currentPlan;
  const periodLabel = formatMonthYear(selectedMonth, selectedYear, currentLanguage);
  const monthNames = getMonthNames(currentLanguage);

  const completedPlanIds = useMemo(
    () =>
      new Set(
        reflections.filter((r) => r.status === 'COMPLETED').map((r) => r.monthlyPlanId)
      ),
    [reflections]
  );
  const isActivePlanLocked = Boolean(activePlan && completedPlanIds.has(activePlan.id));

  useEffect(() => {
    dispatch(fetchCurrentPlan({ month: selectedMonth, year: selectedYear }));
    dispatch(fetchReflections());
  }, [dispatch, selectedMonth, selectedYear]);

  const loadExpenses = useCallback(() => {
    if (isPeriodMismatch || !activePlan) {
      return;
    }

    dispatch(
      fetchExpenses({
        ...filters,
        planId: activePlan.id,
      })
    );
  }, [dispatch, filters, activePlan, isPeriodMismatch]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        dispatch(setExpenseFilters({ search: searchInput, page: 1 }));
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput, filters.search, dispatch]);

  const resetToCreateMode = useCallback(() => {
    setEditingExpense(null);
    setDuplicateExpense(null);
    setFormResetVersion((v) => v + 1);
  }, []);

  const handleAfterExpensesMutation = useCallback(() => {
    resetToCreateMode();
    loadExpenses();
  }, [resetToCreateMode, loadExpenses]);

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
  } = useExpenseSelection(completedPlanIds, handleAfterExpensesMutation);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const deletedId = deleteTarget.id;
    const res = await dispatch(deleteExpense(deletedId));
    setDeleting(false);
    if (deleteExpense.fulfilled.match(res)) {
      toast.success(t('expenses.toastDeleted'));
      setDeleteTarget(null);
      if (editingExpense?.id === deletedId || duplicateExpense?.id === deletedId) {
        resetToCreateMode();
      }
      loadExpenses();
    } else {
      toast.error(res.payload || t('expenses.errorDelete'));
    }
  };

  const scrollExpenseSlipIntoView = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      expenseSlipRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleOpenEdit = (exp: Expense) => {
    if (completedPlanIds.has(exp.monthlyPlanId)) return;
    setEditingExpense(exp);
    setDuplicateExpense(null);
    scrollExpenseSlipIntoView();
  };

  const handleOpenDuplicate = (exp: Expense) => {
    if (completedPlanIds.has(exp.monthlyPlanId)) return;
    setEditingExpense(null);
    setDuplicateExpense(exp);
    scrollExpenseSlipIntoView();
  };

  const handleRequestDelete = (exp: Expense) => {
    if (completedPlanIds.has(exp.monthlyPlanId)) return;
    setDeleteTarget(exp);
  };

  const bulkUnit =
    selectedIds.size === 1 ? t('common.expenseSingular') : t('common.expensePlural');

  const isFormInEditOrDuplicate = Boolean(editingExpense || duplicateExpense);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-ink">{t('expenses.title')}</h2>
        <p className="text-xs text-ink-muted mt-1">
          {t('expenses.subtitle', { period: periodLabel })}
        </p>
      </div>

      {!isPeriodMismatch && isActivePlanLocked && (
        <SealedMonthBanner month={monthNames[(activePlan?.month ?? selectedMonth) - 1]} />
      )}

      {planLoading || isPeriodMismatch ? (
        <CardSkeleton rows={6} />
      ) : !activePlan ? (
        <EmptyState
          icon={CalendarRange}
          title={t('common.noPlanForPeriod', { period: periodLabel })}
          description={t('expenses.noPlanDesc')}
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Controls & Expense Ledger Cards */}
          <div className="lg:col-span-8 space-y-5">
            <ExpenseControlsBar
              filters={filters}
              searchInput={searchInput}
              groupBy={groupBy}
              selectMode={selectMode}
              selectedIds={selectedIds}
              visibleExpenses={expenses}
              completedPlanIds={completedPlanIds}
              onSearchChange={setSearchInput}
              onFiltersChange={(patch) => dispatch(setExpenseFilters(patch))}
              onGroupByChange={setGroupBy}
              onToggleSelectMode={toggleSelectMode}
              onToggleSelectAll={() => toggleSelectAllOnPage(expenses)}
              onRequestBulkDelete={() => setConfirmBulkDeleteOpen(true)}
            />

            {loading ? (
              <CardSkeleton rows={6} />
            ) : expenses.length === 0 ? (
              <EmptyState
                icon={ArrowDownRight}
                title={t('expenses.noExpensesTitle')}
                description={t('expenses.noExpensesDesc')}
              />
            ) : (
              <ExpenseLedgerList
                expenses={expenses}
                pagination={pagination}
                completedPlanIds={completedPlanIds}
                groupBy={groupBy}
                selectMode={selectMode}
                selectedIds={selectedIds}
                onToggleSelect={toggleSelectId}
                onPageChange={(nextPage) => dispatch(setExpenseFilters({ page: nextPage }))}
                onEdit={handleOpenEdit}
                onDelete={handleRequestDelete}
                onDuplicate={handleOpenDuplicate}
              />
            )}
          </div>

          {/* Right: Pinned Paper Expense Slip */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <section
              ref={expenseSlipRef}
              className="relative paper-sheet border border-line rounded-sm p-6 shadow-[0_2px_10px_rgba(37,36,34,0.08)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.36)]"
            >
              <div
                aria-hidden="true"
                className="paper-pin pointer-events-none absolute top-3.5 right-4 w-5 h-5 rounded-full"
              />

              <div className="pr-8 pb-3 mb-4 border-b border-dashed border-line-strong">
                <h3 className="font-serif text-base font-semibold text-ink">
                  {editingExpense ? t('expenses.editExpense') : t('expenses.recordExpense')}
                </h3>
                <p className="text-xs text-ink-muted mt-0.5">
                  {t('expenses.modalSubtitle', { period: periodLabel })}
                </p>
              </div>

              <ExpenseForm
                key={`${activePlan.id}-${editingExpense?.id ?? (duplicateExpense ? `dup-${duplicateExpense.id}` : `new-${formResetVersion}`)}`}
                plan={activePlan}
                expense={editingExpense}
                duplicateFrom={duplicateExpense}
                disabled={isActivePlanLocked}
                variant="paper"
                onCancel={isFormInEditOrDuplicate ? resetToCreateMode : undefined}
                onSuccess={handleAfterExpensesMutation}
              />
            </section>
          </aside>
        </div>
      )}

      <div className="pt-1 text-center">
        <Link to="/expenses/all" className="text-sm font-medium text-accent-text hover:underline">
          {t('expenses.showAll')}
        </Link>
      </div>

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
