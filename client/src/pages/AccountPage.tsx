import { FormEvent, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, RotateCcw, Save, Settings } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { useToast } from '../components/ToastProvider';
import {
  changeAccountPassword,
  updateAccountDetails,
} from '../features/auth/authSlice';
import { useTranslation } from '../services/i18n';
import { User } from '../types/models';
import { formatDateDisplay, formatDateTimeDisplay } from '../utils/formatters';

interface ProfileDetailsFormProps {
  user: User;
  savingAccount: boolean;
}

function ProfileDetailsForm({ user, savingAccount }: ProfileDetailsFormProps) {
  const dispatch = useAppDispatch();
  const toast = useToast();
  const { t } = useTranslation();

  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [email, setEmail] = useState(user.email);
  const [formError, setFormError] = useState('');

  const isDirty = useMemo(
    () =>
      firstName.trim() !== user.firstName ||
      lastName.trim() !== user.lastName ||
      email.trim().toLowerCase() !== user.email.toLowerCase(),
    [firstName, lastName, email, user]
  );

  const handleDiscard = () => {
    setFormError('');
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setEmail(user.email);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedFirst) {
      setFormError(t('account.errorFirstNameRequired'));
      return;
    }
    if (!trimmedEmail) {
      setFormError(t('account.errorEmailRequired'));
      return;
    }
    if (trimmedEmail !== 'admin' && !trimmedEmail.includes('@')) {
      setFormError(t('account.errorValidEmail'));
      return;
    }

    const res = await dispatch(
      updateAccountDetails({
        firstName: trimmedFirst,
        lastName: trimmedLast,
        email: trimmedEmail,
      })
    );

    if (updateAccountDetails.fulfilled.match(res)) {
      toast.success(t('account.profileUpdated'));
    } else {
      setFormError(res.payload || t('account.errorProfileUpdate'));
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface border border-line rounded-xl p-6 space-y-5"
      noValidate
    >
      <div className="border-b border-line pb-4">
        <h3 className="text-sm font-semibold text-ink">{t('account.profileDetails')}</h3>
        <p className="text-xs text-ink-muted mt-0.5">{t('account.profileDetailsDesc')}</p>
      </div>

      {formError && (
        <div
          role="alert"
          className="rounded-lg bg-danger-bg border border-danger-line px-4 py-3 text-sm text-danger"
        >
          {formError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="account-first-name"
            className="block text-xs font-medium text-ink-secondary mb-1.5"
          >
            {t('account.firstName')}
          </label>
          <input
            id="account-first-name"
            type="text"
            autoComplete="given-name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line-strong rounded-lg text-ink placeholder:text-ink-placeholder focus:outline-none focus:border-accent-text focus:ring-2 focus:ring-accent/15"
          />
        </div>

        <div>
          <label
            htmlFor="account-last-name"
            className="block text-xs font-medium text-ink-secondary mb-1.5"
          >
            {t('account.lastName')}
          </label>
          <input
            id="account-last-name"
            type="text"
            autoComplete="family-name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line-strong rounded-lg text-ink placeholder:text-ink-placeholder focus:outline-none focus:border-accent-text focus:ring-2 focus:ring-accent/15"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="account-email"
          className="block text-xs font-medium text-ink-secondary mb-1.5"
        >
          {t('account.emailAddress')}
        </label>
        <input
          id="account-email"
          type={email === 'admin' ? 'text' : 'email'}
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line-strong rounded-lg text-ink placeholder:text-ink-placeholder focus:outline-none focus:border-accent-text focus:ring-2 focus:ring-accent/15"
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={handleDiscard}
          disabled={savingAccount || !isDirty}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-ink-secondary bg-canvas border border-line-strong rounded-lg hover:bg-subtle transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          <span>{t('account.discardChanges')}</span>
        </button>

        <button
          type="submit"
          disabled={savingAccount || !isDirty}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Save className="w-4 h-4 shrink-0" />
          <span>{savingAccount ? t('common.saving') : t('account.saveProfile')}</span>
        </button>
      </div>
    </form>
  );
}

function ChangePasswordForm({ savingPassword }: { savingPassword: boolean }) {
  const dispatch = useAppDispatch();
  const toast = useToast();
  const { t } = useTranslation();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [formError, setFormError] = useState('');

  const canSubmit = currentPassword.length > 0 && newPassword.length > 0 && repeatPassword.length > 0;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!currentPassword) {
      setFormError(t('account.errorCurrentPasswordRequired'));
      return;
    }
    if (newPassword.length < 8) {
      setFormError(t('account.errorNewPasswordLength'));
      return;
    }
    if (newPassword === currentPassword) {
      setFormError(t('account.errorNewPasswordSame'));
      return;
    }
    if (newPassword !== repeatPassword) {
      setFormError(t('account.errorNewPasswordsMismatch'));
      return;
    }

    const res = await dispatch(
      changeAccountPassword({
        currentPassword,
        newPassword,
        repeatPassword,
      })
    );

    if (changeAccountPassword.fulfilled.match(res)) {
      setCurrentPassword('');
      setNewPassword('');
      setRepeatPassword('');
      toast.success(t('account.passwordUpdated'));
    } else {
      setFormError(res.payload || t('account.errorPasswordUpdate'));
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface border border-line rounded-xl p-6 space-y-5"
      noValidate
    >
      <div className="border-b border-line pb-4">
        <h3 className="text-sm font-semibold text-ink">{t('account.changePassword')}</h3>
        <p className="text-xs text-ink-muted mt-0.5">{t('account.changePasswordDesc')}</p>
      </div>

      {formError && (
        <div
          role="alert"
          className="rounded-lg bg-danger-bg border border-danger-line px-4 py-3 text-sm text-danger"
        >
          {formError}
        </div>
      )}

      <div>
        <label
          htmlFor="account-current-password"
          className="block text-xs font-medium text-ink-secondary mb-1.5"
        >
          {t('account.currentPassword')}
        </label>
        <input
          id="account-current-password"
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder={t('account.currentPasswordPlaceholder')}
          className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line-strong rounded-lg text-ink placeholder:text-ink-placeholder focus:outline-none focus:border-accent-text focus:ring-2 focus:ring-accent/15"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="account-new-password"
            className="block text-xs font-medium text-ink-secondary mb-1.5"
          >
            {t('account.newPassword')}
          </label>
          <input
            id="account-new-password"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder={t('account.newPasswordPlaceholder')}
            className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line-strong rounded-lg text-ink placeholder:text-ink-placeholder focus:outline-none focus:border-accent-text focus:ring-2 focus:ring-accent/15"
          />
        </div>

        <div>
          <label
            htmlFor="account-repeat-password"
            className="block text-xs font-medium text-ink-secondary mb-1.5"
          >
            {t('account.repeatNewPassword')}
          </label>
          <input
            id="account-repeat-password"
            type="password"
            autoComplete="new-password"
            value={repeatPassword}
            onChange={(e) => setRepeatPassword(e.target.value)}
            placeholder={t('account.repeatNewPasswordPlaceholder')}
            className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line-strong rounded-lg text-ink placeholder:text-ink-placeholder focus:outline-none focus:border-accent-text focus:ring-2 focus:ring-accent/15"
          />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={savingPassword || !canSubmit}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <KeyRound className="w-4 h-4 shrink-0" />
          <span>
            {savingPassword ? t('account.updatingPassword') : t('account.updatePassword')}
          </span>
        </button>
      </div>
    </form>
  );
}

export default function AccountPage() {
  const { t, currentLanguage } = useTranslation();
  const { user, loading, savingAccount, savingPassword } = useAppSelector((state) => state.auth);
  const settings = useAppSelector((state) => state.settings.data);

  const dateFormat = settings?.dateFormat ?? 'MMM D, YYYY';
  const language = settings?.language ?? currentLanguage;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-ink">{t('account.title')}</h2>
        <p className="text-xs text-ink-muted mt-1">{t('account.subtitle')}</p>
      </div>

      {loading && !user ? (
        <CardSkeleton rows={6} />
      ) : user ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            <ProfileDetailsForm
              key={`${user.id}-${user.updatedAt ?? ''}-${user.email}`}
              user={user}
              savingAccount={savingAccount}
            />
            <ChangePasswordForm savingPassword={savingPassword} />
          </div>

          <div className="lg:col-span-4 space-y-6">
            <section className="bg-surface border border-line rounded-xl p-6 space-y-5 sticky top-20">
              <div>
                <h3 className="text-sm font-semibold text-ink">{t('account.activityTitle')}</h3>
                <p className="text-xs text-ink-muted mt-0.5 truncate">
                  {user.firstName} {user.lastName} · {user.email}
                </p>
              </div>

              <div className="space-y-3.5 text-sm border-t border-b border-line py-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-ink-muted">{t('account.lastSignIn')}</span>
                  <span className="font-mono tabular-nums text-xs font-medium text-ink text-right">
                    {user.lastLoginAt
                      ? formatDateTimeDisplay(user.lastLoginAt, dateFormat, language)
                      : t('account.notRecordedYet')}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-ink-muted">{t('account.totalSignIns')}</span>
                  <span className="font-mono tabular-nums font-semibold text-ink">
                    {user.loginCount}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-ink-muted">{t('account.failedAttempts')}</span>
                  <span className="font-mono tabular-nums font-semibold text-ink">
                    {user.failLoginCount}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-ink-muted">{t('account.memberSince')}</span>
                  <span className="font-mono tabular-nums text-xs text-ink-secondary">
                    {user.createdAt
                      ? formatDateDisplay(user.createdAt, dateFormat, language)
                      : '—'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-ink-muted">{t('account.lastUpdated')}</span>
                  <span className="font-mono tabular-nums text-xs text-ink-secondary">
                    {user.updatedAt
                      ? formatDateTimeDisplay(user.updatedAt, dateFormat, language)
                      : '—'}
                  </span>
                </div>
              </div>

              <Link
                to="/settings"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-ink-secondary bg-canvas border border-line-strong rounded-lg hover:bg-subtle transition-colors whitespace-nowrap shrink-0"
              >
                <Settings className="w-3.5 h-3.5 shrink-0" />
                <span>{t('account.personalPreferences')}</span>
              </Link>
            </section>
          </div>
        </div>
      ) : null}
    </div>
  );
}
