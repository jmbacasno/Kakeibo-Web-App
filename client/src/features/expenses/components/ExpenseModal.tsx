import Modal from '../../../components/Modal';
import { useTranslation } from '../../../services/i18n';
import { Expense, MonthlyPlan } from '../../../types/models';
import { formatMonthYear } from '../../../utils/formatters';
import ExpenseForm from './ExpenseForm';

interface ExpenseModalProps {
  open: boolean;
  onClose: () => void;
  plan: Pick<MonthlyPlan, 'id' | 'month' | 'year'>;
  expense?: Expense | null;
  duplicateFrom?: Expense | null;
  onSuccess?: () => void;
}

export default function ExpenseModal({
  open,
  onClose,
  plan,
  expense = null,
  duplicateFrom = null,
  onSuccess,
}: ExpenseModalProps) {
  const { t } = useTranslation();
  const isEditing = Boolean(expense);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? t('expenses.editExpense') : t('expenses.recordExpense')}
      subtitle={t('expenses.modalSubtitle', { period: formatMonthYear(plan.month, plan.year) })}
    >
      {open && (
        <ExpenseForm
          key={`${plan.id}-${expense?.id ?? (duplicateFrom ? `dup-${duplicateFrom.id}` : 'new')}`}
          plan={plan}
          expense={expense}
          duplicateFrom={duplicateFrom}
          variant="modal"
          onCancel={onClose}
          onSuccess={() => {
            onSuccess?.();
            onClose();
          }}
        />
      )}
    </Modal>
  );
}
