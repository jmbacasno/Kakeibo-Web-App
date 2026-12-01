import { createContext, ReactNode, useContext, useMemo } from 'react';
import { useTranslation } from '../services/i18n';
import { toast as sonnerToast, Toaster } from './ui/common';

interface ToastContextValue {
  success: (msg: string) => void;
  error: (msg: string) => void;
  info: (msg: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();

  const toast = useMemo<ToastContextValue>(
    () => ({
      success: (msg) => {
        sonnerToast.success(msg);
      },
      error: (msg) => {
        sonnerToast.error(msg, { duration: 5500 });
      },
      info: (msg) => {
        sonnerToast.info(msg);
      },
    }),
    []
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <Toaster
        toastOptions={{
          closeButtonAriaLabel: t('common.dismissNotification'),
        }}
      />
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
