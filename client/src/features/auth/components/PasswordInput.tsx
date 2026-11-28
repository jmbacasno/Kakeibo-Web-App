import { useState } from 'react';
import { useTranslation } from '../../../services/i18n';

interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: 'current-password' | 'new-password';
  placeholder?: string;
  error?: string;
  describedBy?: string;
}

export default function PasswordInput({
  id,
  label,
  value,
  onChange,
  autoComplete,
  placeholder,
  error,
  describedBy,
}: PasswordInputProps) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  const errorId = `${id}-error`;
  const ariaDescribedBy = [describedBy, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-ink-secondary mb-1.5">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={ariaDescribedBy}
          className={`w-full pl-3.5 pr-16 py-2.5 text-sm bg-surface border rounded-lg text-ink placeholder:text-ink-placeholder focus:outline-none focus:ring-2 ${
            error
              ? 'border-danger-accent focus:border-danger-accent focus:ring-danger-accent/20'
              : 'border-line-strong focus:border-accent-text focus:ring-accent/15'
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-pressed={visible}
          aria-label={visible ? t('auth.hidePasswordAria') : t('auth.showPasswordAria')}
          className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-medium text-ink-secondary hover:text-ink rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-accent-text"
        >
          {visible ? t('auth.hidePassword') : t('auth.showPassword')}
        </button>
      </div>
      {error && (
        <p id={errorId} role="status" className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
