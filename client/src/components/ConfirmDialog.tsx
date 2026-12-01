import { AlertTriangle } from 'lucide-react';
import { useTranslation } from '../services/i18n';
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from './ui/common';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  loading?: boolean;
}

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel,
  destructive = true,
  loading = false,
}: ConfirmDialogProps) {
  const { t } = useTranslation();

  return (
    <AlertDialogContent
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen && !loading) {
          onClose();
        }
      }}
      isKeyboardDismissDisabled={loading}
    >
      <AlertDialogHeader>
        {destructive && (
          <AlertDialogMedia className="bg-danger-bg border-danger-line text-danger-accent">
            <AlertTriangle />
          </AlertDialogMedia>
        )}
        <AlertDialogTitle>{title ?? t('common.confirmAction')}</AlertDialogTitle>
        <AlertDialogDescription>{message}</AlertDialogDescription>
      </AlertDialogHeader>

      <AlertDialogFooter>
        <AlertDialogCancel onPress={onClose} isDisabled={loading}>
          {t('common.cancel')}
        </AlertDialogCancel>
        <AlertDialogAction
          slot={undefined}
          variant={destructive ? 'destructive' : 'default'}
          onPress={onConfirm}
          isDisabled={loading}
        >
          {loading ? t('common.processing') : confirmLabel ?? t('common.delete')}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}
