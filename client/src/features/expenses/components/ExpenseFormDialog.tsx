import { X } from 'lucide-react';
import {
  Button,
  buttonVariants,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogModal,
  DialogOverlay,
  DialogTitle,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  ScrollArea,
} from '../../../components/ui/common';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import { useTranslation } from '../../../services/i18n';
import { Expense, MonthlyPlan } from '../../../types/models';
import { formatMonthYear } from '../../../utils/formatters';
import ExpenseForm from './ExpenseForm';

export interface ExpenseFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan: Pick<MonthlyPlan, 'id' | 'month' | 'year'>;
  expense?: Expense | null;
  duplicateFrom?: Expense | null;
  disabled?: boolean;
  formResetVersion?: number;
  /** Restrict desktop centered dialog to tablet (< lg) when a sidebar form handles lg+. */
  desktopScope?: 'all' | 'tabletOnly';
  onSuccess?: () => void;
}

export default function ExpenseFormDialog({
  open,
  onOpenChange,
  plan,
  expense = null,
  duplicateFrom = null,
  disabled = false,
  formResetVersion = 0,
  desktopScope = 'all',
  onSuccess,
}: ExpenseFormDialogProps) {
  const { t, currentLanguage } = useTranslation();
  const isMobileViewport = useMediaQuery('(max-width: 767px)');
  const isTabletOrDesktop = useMediaQuery(
    desktopScope === 'tabletOnly'
      ? '(min-width: 768px) and (max-width: 1023px)'
      : '(min-width: 768px)'
  );

  const isEditing = Boolean(expense);
  const title = isEditing ? t('expenses.editExpense') : t('expenses.recordExpense');
  const subtitle = t('expenses.modalSubtitle', {
    period: formatMonthYear(plan.month, plan.year, currentLanguage),
  });
  const formKeyBase = `${plan.id}-${
    expense?.id ?? (duplicateFrom ? `dup-${duplicateFrom.id}` : `new-${formResetVersion}`)
  }`;

  const handleClose = () => {
    onOpenChange(false);
  };

  const handleSuccess = () => {
    onSuccess?.();
    onOpenChange(false);
  };

  return (
    <>
      {/* Mobile Expense Form Bottom Drawer (< md) */}
      <Drawer
        open={open && isMobileViewport}
        onOpenChange={(isOpen, eventDetails) => {
          if (!isOpen && eventDetails?.reason === 'outside-press') {
            const target = eventDetails.event?.target;
            if (target instanceof Element && target.closest('[data-slot="popover"]')) {
              eventDetails.cancel();
              return;
            }
          }
          onOpenChange(isOpen);
        }}
        swipeDirection="down"
        showSwipeHandle
      >
        <DrawerContent
          overlayClassName="md:hidden"
          viewportClassName="md:hidden"
          className="paper-sheet [--drawer-bleed-background:#fffef9] dark:[--drawer-bleed-background:var(--bg-surface)] max-h-[90dvh]"
        >
          <DrawerHeader className="flex-row items-start justify-between gap-3 px-5 pt-2 pb-3 border-b border-dashed border-line-strong text-left">
            <div className="min-w-0">
              <DrawerTitle className="font-serif text-base font-semibold text-ink">
                {title}
              </DrawerTitle>
              <DrawerDescription className="text-xs text-ink-muted mt-0.5">
                {subtitle}
              </DrawerDescription>
            </div>
            <DrawerClose
              aria-label={t('common.closeDialog')}
              className={`${buttonVariants({ variant: 'ghost', size: 'iconSm' })} text-ink-muted hover:text-ink shrink-0`}
            >
              <X className="w-4 h-4" />
            </DrawerClose>
          </DrawerHeader>
          <ScrollArea className="flex-1 min-h-0 px-5 py-5">
            <ExpenseForm
              key={`drawer-${formKeyBase}`}
              plan={plan}
              expense={expense}
              duplicateFrom={duplicateFrom}
              disabled={disabled}
              variant="paper"
              onCancel={handleClose}
              onSuccess={handleSuccess}
            />
          </ScrollArea>
        </DrawerContent>
      </Drawer>

      {/* Tablet / Desktop Expense Form Centered Paper Dialog (md+) */}
      <DialogOverlay
        isOpen={open && isTabletOrDesktop}
        onOpenChange={onOpenChange}
        isDismissable
        className={
          desktopScope === 'tabletOnly'
            ? 'hidden md:flex lg:hidden'
            : 'hidden md:flex'
        }
      >
        <DialogModal className="relative max-w-xl paper-sheet border border-line rounded-sm shadow-[0_8px_28px_rgba(37,36,34,0.18)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.48)]">
          <DialogContent>
            <DialogHeader className="px-6 pt-5 pb-3.5 border-b border-dashed border-line-strong">
              <div className="min-w-0">
                <DialogTitle className="font-serif text-base font-semibold text-ink">
                  {title}
                </DialogTitle>
                <DialogDescription className="text-xs text-ink-muted mt-0.5">
                  {subtitle}
                </DialogDescription>
              </div>
              <Button
                variant="ghost"
                size="iconSm"
                onPress={handleClose}
                aria-label={t('common.closeDialog')}
                className="text-ink-muted hover:text-ink shrink-0"
              >
                <X className="w-4 h-4" />
              </Button>
            </DialogHeader>
            <DialogBody className="px-6 py-5">
              <ExpenseForm
                key={`dialog-${formKeyBase}`}
                plan={plan}
                expense={expense}
                duplicateFrom={duplicateFrom}
                disabled={disabled}
                variant="paper"
                onCancel={handleClose}
                onSuccess={handleSuccess}
              />
            </DialogBody>
          </DialogContent>
        </DialogModal>
      </DialogOverlay>
    </>
  );
}
