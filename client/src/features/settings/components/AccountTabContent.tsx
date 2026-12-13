import { FormEvent, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CardSkeleton } from '../../../components/LoadingSkeleton';
import { useToast } from '../../../components/ToastProvider';
import { Button, Field, FieldLabel, Input } from '../../../components/ui/common';
import {
  useAuth,
  useChangePasswordMutation,
  useDeleteAccountMutation,
  useUpdateAccountMutation,
} from '../../auth/authQueries';
import { getErrorMessage } from '../../../services/api';
import { useTranslation } from '../../../services/i18n';
import type { User } from '../../../types/models';
import { exportAccountData } from '../exportAccountData';
import SettingsFieldRow from './SettingsFieldRow';
import SettingsGroup from './SettingsGroup';

interface ProfileErrors {
  firstName?: string;
  email?: string;
}

interface PasswordErrors {
  currentPassword?: string;
  newPassword?: string;
  repeatPassword?: string;
}

function ProfileGroup({ user }: { user: User }) {
  const toast = useToast();
  const { t } = useTranslation();
  const updateAccountMutation = useUpdateAccountMutation();

  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [email, setEmail] = useState(user.email);
  const [fieldErrors, setFieldErrors] = useState<ProfileErrors>({});
  const [serverError, setServerError] = useState('');
  const [saved, setSaved] = useState(false);

  const isDirty = useMemo(
    () =>
      firstName.trim() !== user.firstName ||
      lastName.trim() !== user.lastName ||
      email.trim().toLowerCase() !== user.email.toLowerCase(),
    [firstName, lastName, email, user]
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError('');
    setSaved(false);

    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    const nextErrors: ProfileErrors = {};
    if (!trimmedFirst) {
      nextErrors.firstName = t('account.errorFirstNameRequired');
    }
    if (!trimmedEmail) {
      nextErrors.email = t('account.errorEmailRequired');
    } else if (trimmedEmail !== 'admin' && !trimmedEmail.includes('@')) {
      nextErrors.email = t('account.errorValidEmail');
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    try {
      await updateAccountMutation.mutateAsync({
        firstName: trimmedFirst,
        lastName: trimmedLast,
        email: trimmedEmail,
      });
      setSaved(true);
      toast.success(t('account.profileUpdated'));
    } catch (err) {
      setServerError(getErrorMessage(err, t('account.errorProfileUpdate')));
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <SettingsGroup
        label={t('settings.groupProfile')}
        footer={
          <>
            <span
              aria-live="polite"
              className="text-xs font-medium text-success text-center md:text-left"
            >
              {saved ? t('account.saved') : ''}
            </span>
            <Button
              type="submit"
              isDisabled={updateAccountMutation.isPending || !isDirty}
              className="w-full md:w-auto min-h-11 md:min-h-9"
            >
              {updateAccountMutation.isPending
                ? t('account.saving')
                : t('account.saveProfile')}
            </Button>
          </>
        }
      >
        {serverError && (
          <div
            role="alert"
            className="mb-3 rounded-lg bg-danger-bg border border-danger-line px-4 py-3 text-sm text-danger"
          >
            {serverError}
          </div>
        )}

        <SettingsFieldRow
          title={t('account.firstName')}
          description={t('account.firstNameHint')}
          htmlFor="settings-first-name"
          error={fieldErrors.firstName}
          errorId="settings-first-name-error"
        >
          <Input
            id="settings-first-name"
            type="text"
            autoComplete="given-name"
            value={firstName}
            aria-invalid={Boolean(fieldErrors.firstName)}
            aria-describedby={fieldErrors.firstName ? 'settings-first-name-error' : undefined}
            onChange={(e) => {
              setSaved(false);
              setServerError('');
              setFirstName(e.target.value);
              if (fieldErrors.firstName) {
                setFieldErrors((prev) => ({ ...prev, firstName: undefined }));
              }
            }}
            className="min-h-11 md:min-h-10"
          />
        </SettingsFieldRow>

        <SettingsFieldRow
          title={t('account.lastName')}
          description={t('account.lastNameHint')}
          htmlFor="settings-last-name"
        >
          <Input
            id="settings-last-name"
            type="text"
            autoComplete="family-name"
            value={lastName}
            onChange={(e) => {
              setSaved(false);
              setServerError('');
              setLastName(e.target.value);
            }}
            className="min-h-11 md:min-h-10"
          />
        </SettingsFieldRow>

        <SettingsFieldRow
          title={t('account.emailAddress')}
          description={t('account.emailAddressHint')}
          htmlFor="settings-email"
          error={fieldErrors.email}
          errorId="settings-email-error"
        >
          <Input
            id="settings-email"
            type={email === 'admin' ? 'text' : 'email'}
            autoComplete="email"
            value={email}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'settings-email-error' : undefined}
            onChange={(e) => {
              setSaved(false);
              setServerError('');
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
            className="min-h-11 md:min-h-10"
          />
        </SettingsFieldRow>
      </SettingsGroup>
    </form>
  );
}

function PasswordGroup() {
  const toast = useToast();
  const { t } = useTranslation();
  const changePasswordMutation = useChangePasswordMutation();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<PasswordErrors>({});
  const [serverError, setServerError] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError('');
    setSaved(false);

    const nextErrors: PasswordErrors = {};
    if (!currentPassword) {
      nextErrors.currentPassword = t('account.errorCurrentPasswordRequired');
    }
    if (newPassword.length < 8) {
      nextErrors.newPassword = t('account.errorNewPasswordLength');
    } else if (currentPassword && newPassword === currentPassword) {
      nextErrors.newPassword = t('account.errorNewPasswordSame');
    }
    if (!repeatPassword || newPassword !== repeatPassword) {
      nextErrors.repeatPassword = t('account.errorNewPasswordsMismatch');
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    try {
      await changePasswordMutation.mutateAsync({
        currentPassword,
        newPassword,
        repeatPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setRepeatPassword('');
      setSaved(true);
      toast.success(t('account.passwordUpdated'));
    } catch (err) {
      const message = getErrorMessage(err, t('account.errorPasswordUpdate'));
      if (message.toLowerCase().includes('current password')) {
        setFieldErrors({ currentPassword: message });
      } else {
        setServerError(message);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <SettingsGroup
        label={t('settings.groupPassword')}
        footer={
          <>
            <span
              aria-live="polite"
              className="text-xs font-medium text-success text-center md:text-left"
            >
              {saved ? t('account.saved') : ''}
            </span>
            <Button
              type="submit"
              isDisabled={changePasswordMutation.isPending}
              className="w-full md:w-auto min-h-11 md:min-h-9"
            >
              {changePasswordMutation.isPending
                ? t('account.saving')
                : t('account.updatePassword')}
            </Button>
          </>
        }
      >
        {serverError && (
          <div
            role="alert"
            className="mb-3 rounded-lg bg-danger-bg border border-danger-line px-4 py-3 text-sm text-danger"
          >
            {serverError}
          </div>
        )}

        <SettingsFieldRow
          title={t('account.currentPassword')}
          description={t('account.currentPasswordHint')}
          htmlFor="settings-current-password"
          error={fieldErrors.currentPassword}
          errorId="settings-current-password-error"
        >
          <Input
            id="settings-current-password"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            placeholder={t('account.currentPasswordPlaceholder')}
            aria-invalid={Boolean(fieldErrors.currentPassword)}
            aria-describedby={
              fieldErrors.currentPassword ? 'settings-current-password-error' : undefined
            }
            onChange={(e) => {
              setSaved(false);
              setServerError('');
              setCurrentPassword(e.target.value);
              if (fieldErrors.currentPassword) {
                setFieldErrors((prev) => ({ ...prev, currentPassword: undefined }));
              }
            }}
            className="min-h-11 md:min-h-10"
          />
        </SettingsFieldRow>

        <SettingsFieldRow
          title={t('account.newPassword')}
          description={t('account.newPasswordHint')}
          htmlFor="settings-new-password"
          error={fieldErrors.newPassword}
          errorId="settings-new-password-error"
        >
          <Input
            id="settings-new-password"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            placeholder={t('account.newPasswordPlaceholder')}
            aria-invalid={Boolean(fieldErrors.newPassword)}
            aria-describedby={fieldErrors.newPassword ? 'settings-new-password-error' : undefined}
            onChange={(e) => {
              setSaved(false);
              setServerError('');
              setNewPassword(e.target.value);
              if (fieldErrors.newPassword) {
                setFieldErrors((prev) => ({ ...prev, newPassword: undefined }));
              }
            }}
            className="min-h-11 md:min-h-10"
          />
        </SettingsFieldRow>

        <SettingsFieldRow
          title={t('account.repeatNewPassword')}
          description={t('account.repeatNewPasswordHint')}
          htmlFor="settings-repeat-password"
          error={fieldErrors.repeatPassword}
          errorId="settings-repeat-password-error"
        >
          <Input
            id="settings-repeat-password"
            type="password"
            autoComplete="new-password"
            value={repeatPassword}
            placeholder={t('account.repeatNewPasswordPlaceholder')}
            aria-invalid={Boolean(fieldErrors.repeatPassword)}
            aria-describedby={
              fieldErrors.repeatPassword ? 'settings-repeat-password-error' : undefined
            }
            onChange={(e) => {
              setSaved(false);
              setServerError('');
              setRepeatPassword(e.target.value);
              if (fieldErrors.repeatPassword) {
                setFieldErrors((prev) => ({ ...prev, repeatPassword: undefined }));
              }
            }}
            className="min-h-11 md:min-h-10"
          />
        </SettingsFieldRow>
      </SettingsGroup>
    </form>
  );
}

function DataZoneGroup({ user }: { user: User }) {
  const toast = useToast();
  const { t } = useTranslation();
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  const handleExport = async () => {
    if (exporting) return;
    setExportError('');
    setExporting(true);

    try {
      await exportAccountData(user);
      toast.success(t('account.exportDataSuccess'));
    } catch (err) {
      const message = getErrorMessage(err, t('account.exportDataError'));
      setExportError(message);
      toast.error(message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <SettingsGroup label={t('settings.groupDataZone')}>
      {exportError && (
        <div
          role="alert"
          className="mb-3 rounded-lg bg-danger-bg border border-danger-line px-4 py-3 text-sm text-danger"
        >
          {exportError}
        </div>
      )}

      <SettingsFieldRow
        title={t('account.exportDataTitle')}
        description={t('account.exportDataSummary')}
      >
        <div className="md:flex md:justify-end">
          <Button
            type="button"
            variant="outline"
            isDisabled={exporting}
            onPress={handleExport}
            className="w-full md:w-auto min-h-11 md:min-h-9"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>
              {exporting ? t('account.exportingData') : t('account.exportDataButton')}
            </span>
          </Button>
        </div>
      </SettingsFieldRow>
    </SettingsGroup>
  );
}

function DangerZoneGroup({
  userEmail,
  onDeleted,
}: {
  userEmail: string;
  onDeleted: () => void;
}) {
  const navigate = useNavigate();
  const toast = useToast();
  const { t } = useTranslation();
  const deleteAccountMutation = useDeleteAccountMutation();

  const [expanded, setExpanded] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState('');
  const [deleteError, setDeleteError] = useState('');

  const emailMatches =
    confirmEmail.trim().length > 0 &&
    confirmEmail.trim().toLowerCase() === userEmail.trim().toLowerCase();

  const handleCancel = () => {
    if (deleteAccountMutation.isPending) return;
    setDeleteError('');
    setConfirmEmail('');
    setExpanded(false);
  };

  const handleConfirmDelete = async (e: FormEvent) => {
    e.preventDefault();
    if (!emailMatches || deleteAccountMutation.isPending) return;
    setDeleteError('');

    try {
      await deleteAccountMutation.mutateAsync();
      toast.success(t('account.deleteAccountSuccess'));
      onDeleted();
      navigate('/signin', { replace: true });
    } catch (err) {
      setDeleteError(getErrorMessage(err, t('account.deleteAccountError')));
    }
  };

  return (
    <SettingsGroup label={t('settings.groupDangerZone')} tone="danger">
      {!expanded ? (
        <SettingsFieldRow
          title={t('account.deleteAccountTitle')}
          description={t('account.deleteAccountSummary')}
        >
          <div className="md:flex md:justify-end">
            <Button
              type="button"
              variant="outline"
              onPress={() => {
                setDeleteError('');
                setConfirmEmail('');
                setExpanded(true);
              }}
              className="w-full md:w-auto min-h-11 md:min-h-9 border-danger-line text-danger hover:bg-danger-bg hover:text-danger data-[hovered]:bg-danger-bg data-[hovered]:text-danger"
            >
              {t('account.deleteAccountTitle')}
            </Button>
          </div>
        </SettingsFieldRow>
      ) : (
        <form
          onSubmit={handleConfirmDelete}
          className="border-t border-line py-4 space-y-4"
          noValidate
        >
          <div>
            <h4 className="text-sm font-medium text-ink">
              {t('account.deleteAccountConfirmHeading')}
            </h4>
            <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
              {t('account.deleteAccountConfirmWarning')}
            </p>
          </div>

          {deleteError && (
            <div
              role="alert"
              className="rounded-lg bg-danger-bg border border-danger-line px-4 py-3 text-sm text-danger"
            >
              {deleteError}
            </div>
          )}

          <Field>
            <FieldLabel htmlFor="settings-delete-email">
              {t('account.emailAddress')}
            </FieldLabel>
            <Input
              id="settings-delete-email"
              type="email"
              autoComplete="off"
              value={confirmEmail}
              placeholder={t('account.deleteAccountEmailPlaceholder')}
              disabled={deleteAccountMutation.isPending}
              onChange={(e) => {
                setDeleteError('');
                setConfirmEmail(e.target.value);
              }}
              className="min-h-11 md:min-h-10"
            />
          </Field>

          <div className="flex flex-col md:flex-row md:items-center md:justify-end gap-2.5">
            <Button
              type="button"
              variant="ghost"
              isDisabled={deleteAccountMutation.isPending}
              onPress={handleCancel}
              className="w-full md:w-auto min-h-11 md:min-h-9"
            >
              {t('common.cancel')}
            </Button>

            <Button
              type="submit"
              variant="destructive"
              isDisabled={!emailMatches || deleteAccountMutation.isPending}
              className="w-full md:w-auto min-h-11 md:min-h-9"
            >
              {deleteAccountMutation.isPending
                ? t('account.deletingAccount')
                : t('account.deleteMyAccount')}
            </Button>
          </div>
        </form>
      )}
    </SettingsGroup>
  );
}

export interface AccountTabContentProps {
  onCloseModal: () => void;
}

export default function AccountTabContent({ onCloseModal }: AccountTabContentProps) {
  const { user, loading } = useAuth();

  if (loading && !user) {
    return (
      <div className="space-y-6">
        <CardSkeleton rows={3} />
        <CardSkeleton rows={3} />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="space-y-8">
      <ProfileGroup key={`${user.id}-${user.updatedAt ?? ''}-${user.email}`} user={user} />
      <PasswordGroup />
      <DataZoneGroup user={user} />
      <DangerZoneGroup userEmail={user.email} onDeleted={onCloseModal} />
    </div>
  );
}
