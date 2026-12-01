import { createContext, ReactNode, useContext, useMemo } from 'react';
import { useTranslation } from '../services/i18n';
import { toast as sonnerToast, Toaster } from './ui/common';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  action?: ToastAction;
  duration?: number;
}

interface ToastContextValue {
  success: (msg: string, options?: ToastOptions) => void;
  error: (msg: string, options?: ToastOptions) => void;
  info: (msg: string, options?: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

function toSonnerOptions(options?: ToastOptions, defaultDuration?: number) {
  if (!options && defaultDuration === undefined) return undefined;
  return {
    duration: options?.duration ?? defaultDuration,
    action: options?.action
      ? {
          label: options.action.label,
          onClick: options.action.onClick,
        }
      : undefined,
  };
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();

  const toast = useMemo<ToastContextValue>(
    () => ({
      success: (msg, options) => {
        sonnerToast.success(msg, toSonnerOptions(options));
      },
      error: (msg, options) => {
        sonnerToast.error(msg, toSonnerOptions(options, 5500));
      },
      info: (msg, options) => {
        sonnerToast.info(msg, toSonnerOptions(options));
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
