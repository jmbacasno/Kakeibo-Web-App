import { type ReactNode } from 'react';

export interface SettingsFieldRowProps {
  title: string;
  description: string;
  htmlFor?: string;
  labelId?: string;
  error?: string;
  errorId?: string;
  children: ReactNode;
}

export default function SettingsFieldRow({
  title,
  description,
  htmlFor,
  labelId,
  error,
  errorId,
  children,
}: SettingsFieldRowProps) {
  return (
    <div className="border-t border-line py-3.5 space-y-2.5 md:space-y-0 md:grid md:grid-cols-[minmax(0,1fr)_300px] md:items-center md:gap-6">
      <div className="min-w-0">
        {htmlFor ? (
          <label
            htmlFor={htmlFor}
            id={labelId}
            className="block text-sm font-medium text-ink cursor-pointer"
          >
            {title}
          </label>
        ) : (
          <span id={labelId} className="block text-sm font-medium text-ink">
            {title}
          </span>
        )}
        <p className="text-xs text-ink-muted mt-0.5 leading-snug">{description}</p>
      </div>

      <div className="w-full md:w-[300px] shrink-0 space-y-1.5">
        {children}
        {error && (
          <p id={errorId} role="alert" className="text-xs text-danger">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
