import { type ReactNode } from 'react';
import { cn } from '../../../utils/cn';

export interface SettingsGroupProps {
  label: string;
  tone?: 'default' | 'danger';
  footer?: ReactNode;
  children: ReactNode;
}

export default function SettingsGroup({
  label,
  tone = 'default',
  footer,
  children,
}: SettingsGroupProps) {
  return (
    <section className="space-y-2">
      <h3
        className={cn(
          'text-[11px] font-semibold uppercase tracking-wider',
          tone === 'danger' ? 'text-danger' : 'text-ink-muted'
        )}
      >
        {label}
      </h3>

      <div>{children}</div>

      {footer && (
        <div className="border-t border-line pt-4 flex flex-col-reverse md:flex-row md:items-center md:justify-end gap-2.5">
          {footer}
        </div>
      )}
    </section>
  );
}
