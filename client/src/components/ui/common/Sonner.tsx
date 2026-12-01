import { type CSSProperties } from 'react';
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
  XIcon,
} from 'lucide-react';
import { Toaster as Sonner, toast, type ToasterProps } from 'sonner';
import { resolveTheme, usePreferencesStore } from '../../../stores/preferencesStore';
import { cn } from '../../../utils/cn';

function Toaster({
  className,
  style,
  toastOptions,
  icons,
  theme: themeProp,
  richColors = false,
  closeButton = true,
  ...props
}: ToasterProps) {
  const themeMode = usePreferencesStore((state) => state.themeMode);
  const theme = themeProp ?? themeMode;
  const resolvedTheme = resolveTheme(
    theme === 'light' || theme === 'dark' || theme === 'system' ? theme : 'system'
  );

  return (
    <Sonner
      theme={theme as ToasterProps['theme']}
      richColors={richColors}
      closeButton={closeButton}
      className={cn('toaster group print:hidden', className)}
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
        close: <XIcon className="size-3.5" />,
        ...icons,
      }}
      style={
        {
          '--normal-bg': resolvedTheme === 'dark' ? 'var(--bg-surface)' : '#fffef9',
          '--normal-text': 'var(--text-primary)',
          '--normal-border': 'var(--border-default)',
          '--border-radius': '0.75rem',
          '--toast-close-button-start': 'unset',
          '--toast-close-button-end': '0.5rem',
          '--toast-close-button-transform': 'none',
          ...style,
        } as CSSProperties
      }
      toastOptions={{
        ...toastOptions,
        classNames: {
          toast: 'cn-toast font-sans',
          ...toastOptions?.classNames,
        },
      }}
      {...props}
    />
  );
}

export { Sonner, toast, Toaster, type ToasterProps };
