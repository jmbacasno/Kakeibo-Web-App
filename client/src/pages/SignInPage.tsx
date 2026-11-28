import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { clearAuthError, loginUser } from '../features/auth/authSlice';
import AuthLayout from '../features/auth/components/AuthLayout';
import PasswordInput from '../features/auth/components/PasswordInput';
import { useTranslation } from '../services/i18n';

interface FieldErrors {
  email?: string;
  password?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignInPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { isAuthenticated, loading, error } = useAppSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [showForgotNotice, setShowForgotNotice] = useState(false);
  const submittedRef = useRef(false);

  const redirectTo =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/dashboard';

  useEffect(() => {
    const previousTitle = document.title;
    document.title = t('auth.signInPageTitle');
    return () => {
      document.title = previousTitle;
    };
  }, [t]);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && !submittedRef.current) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setShowForgotNotice(false);
    dispatch(clearAuthError());

    const trimmedEmail = email.trim();
    const nextErrors: FieldErrors = {};

    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = t('auth.errorValidEmail');
    }
    if (!password) {
      nextErrors.password = t('auth.errorPasswordRequired');
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    submittedRef.current = true;
    const res = await dispatch(
      loginUser({
        email: trimmedEmail,
        password,
        keepSignedIn,
      })
    );

    if (loginUser.fulfilled.match(res)) {
      navigate(redirectTo, { replace: true });
    } else {
      submittedRef.current = false;
    }
  };

  return (
    <AuthLayout mode="signin">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-ink">{t('auth.welcomeBack')}</h2>
        <p className="mt-1 text-sm text-ink-muted">{t('auth.welcomeBackSub')}</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="signin-email" className="block text-xs font-medium text-ink-secondary mb-1.5">
            {t('auth.emailLabel')}
          </label>
          <input
            id="signin-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'signin-email-error' : undefined}
            placeholder={t('auth.emailInputPlaceholder')}
            className={`w-full px-3.5 py-2.5 text-sm bg-surface border rounded-lg text-ink placeholder:text-ink-placeholder focus:outline-none focus:ring-2 ${
              fieldErrors.email
                ? 'border-danger-accent focus:border-danger-accent focus:ring-danger-accent/20'
                : 'border-line-strong focus:border-accent-text focus:ring-accent/15'
            }`}
          />
          {fieldErrors.email && (
            <p id="signin-email-error" role="status" className="mt-1.5 text-xs text-danger">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <PasswordInput
          id="signin-password"
          label={t('auth.password')}
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          placeholder={t('auth.signInPasswordPlaceholder')}
          error={fieldErrors.password}
        />

        <div className="flex items-center justify-between gap-3 pt-0.5">
          <label className="inline-flex items-center gap-2 text-xs text-ink-secondary cursor-pointer select-none">
            <input
              type="checkbox"
              checked={keepSignedIn}
              onChange={(e) => setKeepSignedIn(e.target.checked)}
              className="h-4 w-4 rounded border-line-strong text-accent focus-visible:outline-2 focus-visible:outline-accent-text"
            />
            <span>{t('auth.keepMeSignedIn')}</span>
          </label>

          <button
            type="button"
            onClick={() => setShowForgotNotice(true)}
            className="text-xs font-medium text-accent-text hover:underline rounded focus-visible:outline-2 focus-visible:outline-accent-text"
          >
            {t('auth.forgotPassword')}
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 inline-flex items-center justify-center px-4 py-2.5 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
        >
          {loading ? t('auth.signingIn') : t('auth.signIn')}
        </button>

        <div role="status" aria-live="polite" className="min-h-[1.25rem]">
          {error && (
            <div className="rounded-lg bg-danger-bg border border-danger-line px-3.5 py-2.5 text-xs text-danger">
              {error}
            </div>
          )}
          {!error && showForgotNotice && (
            <div className="rounded-lg bg-subtle border border-line px-3.5 py-2.5 text-xs text-ink-secondary">
              {t('auth.forgotPasswordNotice')}
            </div>
          )}
        </div>
      </form>

      <p className="mt-6 pt-5 border-t border-line text-sm text-ink-muted">
        {t('auth.newHere')}{' '}
        <Link
          to="/signup"
          className="font-medium text-accent-text hover:underline rounded focus-visible:outline-2 focus-visible:outline-accent-text"
        >
          {t('auth.createAnAccount')}
        </Link>
      </p>
    </AuthLayout>
  );
}
