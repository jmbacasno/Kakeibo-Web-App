import { type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from '../services/i18n';
import {
  Button,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogModal,
  DialogOverlay,
  DialogTitle,
} from './ui/common';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  maxWidth?: string;
}

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
}: ModalProps) {
  const { t } = useTranslation();

  return (
    <DialogOverlay
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
      isDismissable
    >
      <DialogModal className={maxWidth}>
        <DialogContent>
          <DialogHeader>
            <div>
              <DialogTitle>{title}</DialogTitle>
              {subtitle && <DialogDescription>{subtitle}</DialogDescription>}
            </div>
            <Button
              variant="ghost"
              size="iconSm"
              onPress={onClose}
              aria-label={t('common.closeDialog')}
              className="text-ink-muted hover:text-ink"
            >
              <X className="w-4 h-4" />
            </Button>
          </DialogHeader>
          <DialogBody>{children}</DialogBody>
        </DialogContent>
      </DialogModal>
    </DialogOverlay>
  );
}
