import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, CalendarRange, Plus } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { SealedNextStepBanner } from '../components/NextStepBanner';
import { useToast } from '../components/ToastProvider';
import { Button } from '../components/ui/common';
import ExpenseControlsBar from '../features/expenses/components/ExpenseControlsBar';
import ExpenseForm from '../features/expenses/components/ExpenseForm';
import ExpenseFormDialog from '../features/expenses/components/ExpenseFormDialog';
import ExpenseLedgerList from '../features/expenses/components/ExpenseLedgerList';
import {
  useCreateExpenseMutation,
  useDeleteExpenseMutation,
  usePlanExpensesQuery,
} from '../features/expenses/expenseQueries';
import { useExpenseSelection } from '../features/expenses/useExpenseSelection';
import { useCurrentPlanQuery } from '../features/plans/planQueries';
import { useReflectionsQuery } from '../features/reflections/reflectionQueries';
import { getErrorMessage } from '../services/api';
import { useTranslation } from '../services/i18n';
import { useExpenseFiltersStore } from '../stores/expenseFiltersStore';
import { usePeriodStore } from '../stores/periodStore';
import { Expense } from '../types/models';
import { formatCurrency, formatMonthYear } from '../utils/formatters';

const INITIAL_VISIBLE_COUNT = 25;
const SHOW_MORE_STEP = 25;

export default function ExpensesPage() {
  const toast = useToast();
  const { t, currentLanguage } = useTranslation();

  const selectedMonth = usePeriodStore((state) => state.selectedMonth);
  const selectedYear = usePeriodStore((state) => state.selectedYear);
  const filters = useExpenseFiltersStore((state) => state.filters);
  const groupBy = useExpenseFiltersStore((state) => state.groupBy);
  const setExpenseFilters = useExpenseFiltersStore((state) => state.setExpenseFilters);
  const setGroupBy = useExpenseFiltersStore((state) => state.setGroupBy);

  const { data: activePlan = null, isPending: planLoading } = useCurrentPlanQuery(
    selectedMonth,
    selectedYear
  );
  const { data: reflections = [] } = useReflectionsQuery();
  const {
    data: allExpenses = [],
    isPending: loading,
  } = usePlanExpensesQuery(activePlan?.id, Boolean(activePlan));
  const createExpenseMutation = useCreateExpenseMutation();
  const deleteExpenseMutation = useDeleteExpenseMutation();

  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [duplicateExpense, setDuplicateExpense] = useState<Expense | null>(null);
  const [formResetVersion, setFormResetVersion] = useState(0);
  const [compactFormOpen, setCompactFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);
  const deleting = deleteExpenseMutation.isPending;

  const periodLabel = formatMonthYear(selectedMonth, selectedYear, currentLanguage);

  const completedPlanIds = useMemo(
    () =>
      new Set(
        reflections.filter((r) => r.status === 'COMPLETED').map((r) => r.monthlyPlanId)
      ),
    [reflections]
  );
  const isActivePlanLocked = Boolean(activePlan && completedPlanIds.has(activePlan.id));

  const viewKey = `${activePlan?.id ?? ''}|${filters.category}|${filters.startDate}|${filters.endDate}|${filters.search}|${filters.sortBy}|${filters.sortOrder}|${groupBy}`;
  const [expandedState, setExpandedState] = useState<{ key: string; count: number }>({
    key: viewKey,
    count: INITIAL_VISIBLE_COUNT,
  });
  const visibleCount =
    expandedState.key === viewKey ? expandedState.count : INITIAL_VISIBLE_COUNT;

  const filteredExpenses = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    const filtered = allExpenses.filter((exp) => {
      if (filters.category && exp.category !== filters.category) {
        return false;
      }
      if (filters.startDate && exp.date < filters.startDate) {
        return false;
      }
      if (filters.endDate && exp.date > filters.endDate) {
        return false;
      }
      if (query) {
        const titleMatch = exp.title.toLowerCase().includes(query);
        const notesMatch = (exp.notes ?? '').toLowerCase().includes(query);
        if (!titleMatch && !notesMatch) {
          return false;
        }
      }
      return true;
    });

    const dir = filters.sortOrder === 'asc' ? 1 : -1;

    return [...filtered].sort((a, b) => {
      if (filters.sortBy === 'amount') {
        const diff = a.amount - b.amount;
        if (diff !== 0) return diff * dir;
      } else if (filters.sortBy === 'title') {
        const titleCmp = a.title.localeCompare(b.title, currentLanguage, {
          sensitivity: 'base',
        });
        if (titleCmp !== 0) return titleCmp * dir;
      } else {
        const dateCmp = a.date.localeCompare(b.date);
        if (dateCmp !== 0) return dateCmp * dir;
        const createdCmp = (a.createdAt ?? '').localeCompare(b.createdAt ?? '');
        if (createdCmp !== 0) return createdCmp * dir;
        return b.id.localeCompare(a.id);
      }

      const dateTie = b.date.localeCompare(a.date);
      if (dateTie !== 0) return dateTie;
      return b.id.localeCompare(a.id);
    });
  }, [allExpenses, filters, currentLanguage]);

  const visibleExpenses = useMemo(
    () => filteredExpenses.slice(0, visibleCount),
    [filteredExpenses, visibleCount]
  );
  const hasMoreExpenses = visibleExpenses.length < filteredExpenses.length;

  const resetToCreateMode = useCallback(() => {
    setEditingExpense(null);
    setDuplicateExpense(null);
    setFormResetVersion((v) => v + 1);
  }, []);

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
  } = useExpenseSelection(completedPlanIds, allExpenses, resetToCreateMode);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const targetSnapshot = deleteTarget;
    const deletedId = targetSnapshot.id;
    try {
      await deleteExpenseMutation.mutateAsync(deletedId);
      let undone = false;
      toast.success(t('expenses.toastDeleted'), {
        duration: 6000,
        action: {
          label: t('common.undo'),
          onClick: () => {
            if (undone) return;
            undone = true;
            void createExpenseMutation
              .mutateAsync({
                monthlyPlanId: targetSnapshot.monthlyPlanId,
                category: targetSnapshot.category,
                amount: targetSnapshot.amount,
                title: targetSnapshot.title,
                notes: targetSnapshot.notes ?? null,
                date: targetSnapshot.date.slice(0, 10),
              })
              .then(() => {
                toast.success(t('expenses.toastRestored'));
              })
              .catch((err) => {
                toast.error(getErrorMessage(err, t('expenses.errorRestore')));
              });
          },
        },
      });
      setDeleteTarget(null);
      if (editingExpense?.id === deletedId || duplicateExpense?.id === deletedId) {
        resetToCreateMode();
      }
    } catch (err) {
      toast.error(getErrorMessage(err, t('expenses.errorDelete')));
    }
  };

  const openMobileFormIfCompact = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setCompactFormOpen(true);
    }
  };

  const handleOpenCreateSheet = () => {
    resetToCreateMode();
    setCompactFormOpen(true);
  };

  const handleOpenEdit = (exp: Expense) => {
    if (completedPlanIds.has(exp.monthlyPlanId)) return;
    setEditingExpense(exp);
    setDuplicateExpense(null);
    openMobileFormIfCompact();
  };

  const handleOpenDuplicate = (exp: Expense) => {
    if (completedPlanIds.has(exp.monthlyPlanId)) return;
    setEditingExpense(null);
    setDuplicateExpense(exp);
    openMobileFormIfCompact();
  };

  const handleRequestDelete = (exp: Expense) => {
    if (completedPlanIds.has(exp.monthlyPlanId)) return;
    setDeleteTarget(exp);
  };

  const bulkUnit =
    selectedIds.size === 1 ? t('common.expenseSingular') : t('common.expensePlural');

  const isFormInEditOrDuplicate = Boolean(editingExpense || duplicateExpense);

  return (
    <div>
      <div className={activePlan && !isActivePlanLocked ? 'space-y-6 pb-20 lg:pb-0' : 'space-y-6'}>
        {isActivePlanLocked && (
          <SealedNextStepBanner
            month={activePlan?.month ?? selectedMonth}
            year={activePlan?.year ?? selectedYear}
          />
        )}

      {planLoading ? (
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
              searchInput={filters.search}
              groupBy={groupBy}
              selectMode={selectMode}
              selectedIds={selectedIds}
              visibleExpenses={visibleExpenses}
              completedPlanIds={completedPlanIds}
              onSearchChange={(search) => setExpenseFilters({ search })}
              onFiltersChange={setExpenseFilters}
              onGroupByChange={setGroupBy}
              onToggleSelectMode={toggleSelectMode}
              onToggleSelectAll={() => toggleSelectAllOnPage(visibleExpenses)}
              onRequestBulkDelete={() => setConfirmBulkDeleteOpen(true)}
            />

            {loading ? (
              <CardSkeleton rows={6} />
            ) : filteredExpenses.length === 0 ? (
              <EmptyState
                icon={ArrowDownRight}
                title={t('expenses.noExpensesTitle')}
                description={t('expenses.noExpensesDesc')}
              />
            ) : (
              <ExpenseLedgerList
                expenses={visibleExpenses}
                totalCount={filteredExpenses.length}
                hasMore={hasMoreExpenses}
                onShowMore={() =>
                  setExpandedState({
                    key: viewKey,
                    count: visibleCount + SHOW_MORE_STEP,
                  })
                }
                completedPlanIds={completedPlanIds}
                groupBy={groupBy}
                selectMode={selectMode}
                selectedIds={selectedIds}
                onToggleSelect={toggleSelectId}
                onEdit={handleOpenEdit}
                onDelete={handleRequestDelete}
                onDuplicate={handleOpenDuplicate}
              />
            )}
          </div>

          {/* Right: Pinned Paper Expense Slip (desktop) */}
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24">
            <section className="relative paper-sheet border border-line rounded-sm p-6 shadow-[0_2px_10px_rgba(37,36,34,0.08)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.36)]">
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
                onSuccess={resetToCreateMode}
              />
            </section>
          </aside>

          <ExpenseFormDialog
            open={compactFormOpen}
            onOpenChange={(isOpen) => {
              setCompactFormOpen(isOpen);
              if (!isOpen) {
                resetToCreateMode();
              }
            }}
            plan={activePlan}
            expense={editingExpense}
            duplicateFrom={duplicateExpense}
            disabled={isActivePlanLocked}
            formResetVersion={formResetVersion}
            desktopScope="tabletOnly"
            onSuccess={resetToCreateMode}
          />
        </div>
      )}
      </div>

      {activePlan && !isActivePlanLocked && (
        <>
          <Button
            size="icon"
            onPress={handleOpenCreateSheet}
            aria-label={t('expenses.addExpense')}
            className="fixed bottom-5 right-5 z-30 md:hidden w-14 h-14 rounded-full shadow-[0_6px_20px_rgba(37,36,34,0.22)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
          >
            <Plus className="w-6 h-6" />
          </Button>

          <Button
            size="lg"
            onPress={handleOpenCreateSheet}
            className="fixed bottom-6 right-6 z-30 hidden md:inline-flex lg:hidden h-11 px-5 rounded-full shadow-[0_6px_20px_rgba(37,36,34,0.22)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
          >
            <Plus className="w-4 h-4" />
            <span>{t('expenses.addExpense')}</span>
          </Button>
        </>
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
