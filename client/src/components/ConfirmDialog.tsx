import { AlertTriangle } from 'lucide-react';
import { useTranslation } from '../services/i18n';
import Modal from './Modal';
import { Button, DialogFooter } from './ui/common';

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
    <Modal open={open} onClose={onClose} title={title ?? t('common.confirmAction')} maxWidth="max-w-md">
      <div className="space-y-5">
        <div className="flex items-start gap-3">
          {destructive && (
            <div className="p-2 rounded-lg bg-danger-bg border border-danger-line text-danger-accent shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
          )}
          <p className="text-sm text-ink-secondary leading-relaxed">{message}</p>
        </div>
        <DialogFooter>
          <Button variant="outline" onPress={onClose} isDisabled={loading}>
            {t('common.cancel')}
          </Button>
          <Button
            variant={destructive ? 'destructive' : 'default'}
            onPress={onConfirm}
            isDisabled={loading}
          >
            {loading ? t('common.processing') : confirmLabel ?? t('common.delete')}
          </Button>
        </DialogFooter>
      </div>
    </Modal>
  );
}
