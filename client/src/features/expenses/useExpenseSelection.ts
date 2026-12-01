import { useCallback, useState } from 'react';
import { useToast } from '../../components/ToastProvider';
import { useTranslation } from '../../services/i18n';
import { Expense } from '../../types/models';
import { useCreateExpenseMutation, useDeleteExpenseMutation } from './expenseQueries';

export function useExpenseSelection(
  completedPlanIds: Set<string>,
  expenses: Expense[],
  onDeleted: () => void
) {
  const createExpenseMutation = useCreateExpenseMutation();
  const deleteExpenseMutation = useDeleteExpenseMutation();
  const toast = useToast();
  const { t } = useTranslation();

  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [confirmBulkDeleteOpen, setConfirmBulkDeleteOpen] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const toggleSelectMode = useCallback(() => {
    setSelectMode((prev) => {
      if (prev) {
        setSelectedIds(new Set());
      }
      return !prev;
    });
  }, []);

  const exitSelectMode = useCallback(() => {
    setSelectMode(false);
    setSelectedIds(new Set());
  }, []);

  const toggleSelectId = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const toggleSelectAllOnPage = useCallback(
    (visibleExpenses: Expense[]) => {
      const selectableIds = visibleExpenses
        .filter((exp) => !completedPlanIds.has(exp.monthlyPlanId))
        .map((exp) => exp.id);

      if (selectableIds.length === 0) return;

      setSelectedIds((prev) => {
        const allSelected = selectableIds.every((id) => prev.has(id));
        const next = new Set(prev);
        if (allSelected) {
          for (const id of selectableIds) next.delete(id);
        } else {
          for (const id of selectableIds) next.add(id);
        }
        return next;
      });
    },
    [completedPlanIds]
  );

  const handleBulkDelete = useCallback(async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;

    const expenseById = new Map(expenses.map((exp) => [exp.id, exp]));

    setBulkDeleting(true);
    const results = await Promise.allSettled(ids.map((id) => deleteExpenseMutation.mutateAsync(id)));
    setBulkDeleting(false);

    const deletedExpenses: Expense[] = [];
    results.forEach((res, index) => {
      if (res.status === 'fulfilled') {
        const snapshot = expenseById.get(ids[index]);
        if (snapshot) deletedExpenses.push(snapshot);
      }
    });

    const deletedCount = results.filter((res) => res.status === 'fulfilled').length;
    const failedCount = ids.length - deletedCount;

    if (deletedCount > 0) {
      let undone = false;
      toast.success(
        deletedCount === 1
          ? t('expenses.bulkDeletedOne')
          : t('expenses.bulkDeletedMany', { count: deletedCount }),
        deletedExpenses.length > 0
          ? {
              duration: 6000,
              action: {
                label: t('common.undo'),
                onClick: () => {
                  if (undone) return;
                  undone = true;
                  void Promise.allSettled(
                    deletedExpenses.map((exp) =>
                      createExpenseMutation.mutateAsync({
                        monthlyPlanId: exp.monthlyPlanId,
                        category: exp.category,
                        amount: exp.amount,
                        title: exp.title,
                        notes: exp.notes ?? null,
                        date: exp.date.slice(0, 10),
                      })
                    )
                  ).then((restoreResults) => {
                    const restoredCount = restoreResults.filter(
                      (res) => res.status === 'fulfilled'
                    ).length;
                    const restoreFailedCount = deletedExpenses.length - restoredCount;
                    if (restoredCount > 0) {
                      toast.success(
                        restoredCount === 1
                          ? t('expenses.bulkRestoredOne')
                          : t('expenses.bulkRestoredMany', { count: restoredCount })
                      );
                    }
                    if (restoreFailedCount > 0) {
                      toast.error(
                        restoreFailedCount === 1
                          ? t('expenses.bulkRestoreFailedOne')
                          : t('expenses.bulkRestoreFailedMany', { count: restoreFailedCount })
                      );
                    }
                  });
                },
              },
            }
          : undefined
      );
    }
    if (failedCount > 0) {
      toast.error(
        failedCount === 1
          ? t('expenses.bulkFailedOne')
          : t('expenses.bulkFailedMany', { count: failedCount })
      );
    }

    setConfirmBulkDeleteOpen(false);
    setSelectedIds(new Set());
    setSelectMode(false);
    onDeleted();
  }, [createExpenseMutation, deleteExpenseMutation, expenses, onDeleted, selectedIds, t, toast]);

  return {
    selectMode,
    selectedIds,
    confirmBulkDeleteOpen,
    bulkDeleting,
    setConfirmBulkDeleteOpen,
    toggleSelectMode,
    exitSelectMode,
    toggleSelectId,
    toggleSelectAllOnPage,
    handleBulkDelete,
  };
}
