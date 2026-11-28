import { useTranslation } from '../../../services/i18n';

interface PasswordStrengthMeterProps {
  password: string;
  id?: string;
}

const STRENGTH_COLORS = [
  'bg-danger-accent',
  'bg-warning-accent',
  'bg-info-accent',
  'bg-success-accent',
] as const;

const STRENGTH_LABEL_KEYS = [
  'auth.strengthWeak',
  'auth.strengthFair',
  'auth.strengthGood',
  'auth.strengthStrong',
] as const;

export function getPasswordStrengthScore(password: string): number {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

export default function PasswordStrengthMeter({
  password,
  id = 'password-strength-meter',
}: PasswordStrengthMeterProps) {
  const { t } = useTranslation();
  const score = getPasswordStrengthScore(password);
  const activeColor = score > 0 ? STRENGTH_COLORS[score - 1] : 'bg-subtle';
  const strengthLevel = score > 0 ? t(STRENGTH_LABEL_KEYS[score - 1]) : null;

  return (
    <div id={id} className="mt-2 space-y-1.5" aria-live="polite">
      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[0, 1, 2, 3].map((index) => (
          <span
            key={index}
            className={`h-1.5 rounded-full transition-colors ${
              index < score ? activeColor : 'bg-subtle'
            }`}
          />
        ))}
      </div>
      <p className="text-[11px] text-ink-muted">
        {strengthLevel
          ? t('auth.strengthStatus', { level: strengthLevel })
          : t('auth.strengthHint')}
      </p>
    </div>
  );
}
