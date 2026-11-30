import { useCallback, useState } from 'react';
import { useToast } from '../../components/ToastProvider';
import { useTranslation } from '../../services/i18n';
import { Expense } from '../../types/models';
import { useDeleteExpenseMutation } from './expenseQueries';

export function useExpenseSelection(
  completedPlanIds: Set<string>,
  onDeleted: () => void
) {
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
    (expenses: Expense[]) => {
      const selectableIds = expenses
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

    setBulkDeleting(true);
    const results = await Promise.allSettled(ids.map((id) => deleteExpenseMutation.mutateAsync(id)));
    setBulkDeleting(false);

    const deletedCount = results.filter((res) => res.status === 'fulfilled').length;
    const failedCount = ids.length - deletedCount;

    if (deletedCount > 0) {
      toast.success(
        deletedCount === 1
          ? t('expenses.bulkDeletedOne')
          : t('expenses.bulkDeletedMany', { count: deletedCount })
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
  }, [deleteExpenseMutation, onDeleted, selectedIds, t, toast]);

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
