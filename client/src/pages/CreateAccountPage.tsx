import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Modal from '../components/Modal';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '../components/ui/common';
import { useAuth, useRegisterMutation } from '../features/auth/authQueries';
import AuthLayout from '../features/auth/components/AuthLayout';
import PasswordInput from '../features/auth/components/PasswordInput';
import PasswordStrengthMeter from '../features/auth/components/PasswordStrengthMeter';
import { useUpdateUserSettingsMutation } from '../features/settings/settingsQueries';
import { getErrorMessage } from '../services/api';
import { useTranslation } from '../services/i18n';
import { SupportedCurrency } from '../types/models';

const CURRENCY_KEYS: Array<{ value: SupportedCurrency; labelKey: string }> = [
  { value: 'PHP', labelKey: 'auth.currencyOptionPHP' },
  { value: 'USD', labelKey: 'auth.currencyOptionUSD' },
  { value: 'JPY', labelKey: 'auth.currencyOptionJPY' },
  { value: 'EUR', labelKey: 'auth.currencyOptionEUR' },
  { value: 'GBP', labelKey: 'auth.currencyOptionGBP' },
];

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/);
  return {
    firstName: parts[0] || '',
    lastName: parts.slice(1).join(' '),
  };
}

export default function CreateAccountPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { isAuthenticated, loading } = useAuth();
  const registerMutation = useRegisterMutation();
  const updateSettingsMutation = useUpdateUserSettingsMutation();
  const error = registerMutation.error
    ? getErrorMessage(registerMutation.error)
    : updateSettingsMutation.error
    ? getErrorMessage(updateSettingsMutation.error)
    : null;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [currency, setCurrency] = useState<SupportedCurrency>('PHP');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [policyModal, setPolicyModal] = useState<'terms' | 'privacy' | null>(null);
  const submittedRef = useRef(false);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = t('auth.signUpPageTitle');
    return () => {
      document.title = previousTitle;
    };
  }, [t]);

  useEffect(() => {
    if (isAuthenticated && !submittedRef.current) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    registerMutation.reset();
    updateSettingsMutation.reset();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const nextErrors: FieldErrors = {};

    if (!trimmedName) {
      nextErrors.name = t('auth.errorNameRequired');
    }
    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = t('auth.errorValidEmail');
    }
    if (password.length < 8) {
      nextErrors.password = t('auth.errorPasswordLength');
    }
    if (password !== confirmPassword) {
      nextErrors.confirmPassword = t('auth.errorPasswordsMismatch');
    }
    if (!agreedToTerms) {
      nextErrors.terms = t('auth.errorTermsRequired');
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const { firstName, lastName } = splitFullName(trimmedName);
    submittedRef.current = true;

    try {
      await registerMutation.mutateAsync({
        firstName,
        lastName,
        email: trimmedEmail,
        password,
        repeatPassword: confirmPassword,
      });
      await updateSettingsMutation.mutateAsync({ currency });
      navigate('/plan', { replace: true });
    } catch {
      submittedRef.current = false;
    }
  };

  const isBusy = loading || registerMutation.isPending || updateSettingsMutation.isPending;

  return (
    <AuthLayout mode="signup">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-ink">{t('auth.beginFirstMonth')}</h2>
        <p className="mt-1 text-sm text-ink-muted">{t('auth.beginFirstMonthSub')}</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="signup-name" className="block text-xs font-medium text-ink-secondary mb-1.5">
            {t('auth.nameLabel')}
          </label>
          <input
            id="signup-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? 'signup-name-error' : undefined}
            placeholder={t('auth.namePlaceholder')}
            className={`w-full px-3.5 py-2.5 text-sm bg-surface border rounded-lg text-ink placeholder:text-ink-placeholder focus:outline-none focus:ring-2 ${
              fieldErrors.name
                ? 'border-danger-accent focus:border-danger-accent focus:ring-danger-accent/20'
                : 'border-line-strong focus:border-accent-text focus:ring-accent/15'
            }`}
          />
          {fieldErrors.name && (
            <p id="signup-name-error" role="status" className="mt-1.5 text-xs text-danger">
              {fieldErrors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="signup-email" className="block text-xs font-medium text-ink-secondary mb-1.5">
            {t('auth.emailLabel')}
          </label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'signup-email-error' : undefined}
            placeholder={t('auth.emailInputPlaceholder')}
            className={`w-full px-3.5 py-2.5 text-sm bg-surface border rounded-lg text-ink placeholder:text-ink-placeholder focus:outline-none focus:ring-2 ${
              fieldErrors.email
                ? 'border-danger-accent focus:border-danger-accent focus:ring-danger-accent/20'
                : 'border-line-strong focus:border-accent-text focus:ring-accent/15'
            }`}
          />
          {fieldErrors.email && (
            <p id="signup-email-error" role="status" className="mt-1.5 text-xs text-danger">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <PasswordInput
            id="signup-password"
            label={t('auth.password')}
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            placeholder={t('auth.signUpPasswordPlaceholder')}
            error={fieldErrors.password}
            describedBy="password-strength-meter"
          />
          <PasswordStrengthMeter password={password} id="password-strength-meter" />
        </div>

        <PasswordInput
          id="signup-confirm-password"
          label={t('auth.confirmPasswordLabel')}
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
          placeholder={t('auth.confirmPasswordPlaceholder')}
          error={fieldErrors.confirmPassword}
        />

        <div>
          <Select
            aria-describedby="signup-currency-helper"
            selectedKey={currency}
            onSelectionChange={(key) => {
              if (key !== null) {
                setCurrency(String(key) as SupportedCurrency);
              }
            }}
          >
            <SelectLabel>{t('auth.currencyLabel')}</SelectLabel>
            <SelectTrigger id="signup-currency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CURRENCY_KEYS.map((opt) => {
                const label = t(opt.labelKey);
                return (
                  <SelectItem key={opt.value} id={opt.value} textValue={label}>
                    {label}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
          <p id="signup-currency-helper" className="mt-1.5 text-[11px] text-ink-muted">
            {t('auth.currencyHelper')}
          </p>
        </div>

        <div>
          <label className="flex items-start gap-2.5 text-xs text-ink-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              aria-invalid={Boolean(fieldErrors.terms)}
              aria-describedby={fieldErrors.terms ? 'signup-terms-error' : undefined}
              className="mt-0.5 h-4 w-4 rounded border-line-strong text-accent focus-visible:outline-2 focus-visible:outline-accent-text shrink-0"
            />
            <span className="leading-relaxed">
              {t('auth.agreePrefix')}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setPolicyModal('terms');
                }}
                className="font-medium text-accent-text underline underline-offset-2 hover:text-ink rounded focus-visible:outline-2 focus-visible:outline-accent-text"
              >
                {t('auth.termsLink')}
              </button>
              {t('auth.agreeBetween')}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setPolicyModal('privacy');
                }}
                className="font-medium text-accent-text underline underline-offset-2 hover:text-ink rounded focus-visible:outline-2 focus-visible:outline-accent-text"
              >
                {t('auth.privacyLink')}
              </button>
              {t('auth.agreeSuffix')}
            </span>
          </label>
          {fieldErrors.terms && (
            <p id="signup-terms-error" role="status" className="mt-1.5 text-xs text-danger">
              {fieldErrors.terms}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isBusy}
          className="w-full mt-2 inline-flex items-center justify-center px-4 py-2.5 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
        >
          {isBusy ? t('auth.creatingAccount') : t('auth.createAccount')}
        </button>

        <div role="status" aria-live="polite" className="min-h-[1.25rem]">
          {error && (
            <div className="rounded-lg bg-danger-bg border border-danger-line px-3.5 py-2.5 text-xs text-danger">
              {error}
            </div>
          )}
        </div>
      </form>

      <p className="mt-6 pt-5 border-t border-line text-sm text-ink-muted">
        {t('auth.alreadyHaveAccount')}{' '}
        <Link
          to="/signin"
          className="font-medium text-accent-text hover:underline rounded focus-visible:outline-2 focus-visible:outline-accent-text"
        >
          {t('auth.signIn')}
        </Link>
      </p>

      <Modal
        open={policyModal !== null}
        onClose={() => setPolicyModal(null)}
        title={policyModal === 'terms' ? t('auth.termsTitle') : t('auth.privacyTitle')}
        maxWidth="max-w-md"
      >
        {policyModal === 'terms' ? (
          <div className="space-y-3 text-sm text-ink-secondary leading-relaxed">
            <p>{t('auth.termsBody1')}</p>
            <p>{t('auth.termsBody2')}</p>
          </div>
        ) : (
          <div className="space-y-3 text-sm text-ink-secondary leading-relaxed">
            <p>{t('auth.privacyBody1')}</p>
            <p>{t('auth.privacyBody2')}</p>
          </div>
        )}
      </Modal>
    </AuthLayout>
  );
}
