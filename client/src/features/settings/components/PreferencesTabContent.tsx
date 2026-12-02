import { FormEvent, useId, useMemo, useState } from 'react';
import { CardSkeleton } from '../../../components/LoadingSkeleton';
import { useToast } from '../../../components/ToastProvider';
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/common';
import {
  useUpdateUserSettingsMutation,
  useUserSettingsQuery,
} from '../settingsQueries';
import { getErrorMessage } from '../../../services/api';
import { useTranslation } from '../../../services/i18n';
import type {
  FirstDayOfWeek,
  SupportedCurrency,
  SupportedDateFormat,
  SupportedLanguage,
  SupportedTheme,
  UserSettings,
} from '../../../types/models';
import { formatCurrency, formatDateDisplay } from '../../../utils/formatters';
import SettingsFieldRow from './SettingsFieldRow';
import SettingsGroup from './SettingsGroup';
import ThemeSegmentedControl, { type ThemeOptionItem } from './ThemeSegmentedControl';

const PRIMARY_CURRENCY_OPTIONS: Array<{ value: SupportedCurrency; labelKey: string }> = [
  { value: 'JPY', labelKey: 'settings.currencyJpy' },
  { value: 'PHP', labelKey: 'settings.currencyPhp' },
  { value: 'USD', labelKey: 'settings.currencyUsd' },
  { value: 'EUR', labelKey: 'settings.currencyEur' },
];

const EXTRA_CURRENCY_LABELS: Partial<Record<SupportedCurrency, string>> = {
  GBP: 'British pound (£)',
  CAD: 'Canadian dollar (CA$)',
  AUD: 'Australian dollar (A$)',
  SGD: 'Singapore dollar (S$)',
};

const LANGUAGE_OPTIONS: Array<{ value: SupportedLanguage; label: string }> = [
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
  { value: 'fil', label: 'Filipino' },
  { value: 'ceb', label: 'Cebuano' },
];

const PRIMARY_DATE_FORMATS: Array<{ value: SupportedDateFormat; label: string }> = [
  { value: 'YYYY-MM-DD', label: '2026-12-02' },
  { value: 'DD/MM/YYYY', label: '02/12/2026' },
  { value: 'MM/DD/YYYY', label: '12/02/2026' },
  { value: 'YYYY年M月D日', label: '2026年12月2日' },
];

const SAMPLE_AMOUNT = 128500;
const SAMPLE_DATE = '2026-12-02';

function DisplayPreferencesForm({ settings }: { settings: UserSettings }) {
  const toast = useToast();
  const { t } = useTranslation();
  const updateSettingsMutation = useUpdateUserSettingsMutation();
  const themeLabelId = useId();

  const [theme, setTheme] = useState<SupportedTheme>(settings.theme);
  const [currency, setCurrency] = useState<SupportedCurrency>(settings.currency);
  const [language, setLanguage] = useState<SupportedLanguage>(settings.language);
  const [dateFormat, setDateFormat] = useState<SupportedDateFormat>(settings.dateFormat);
  const [firstDayOfWeek, setFirstDayOfWeek] = useState<FirstDayOfWeek>(settings.firstDayOfWeek);
  const [serverError, setServerError] = useState('');
  const [saved, setSaved] = useState(false);

  const isDirty = useMemo(
    () =>
      theme !== settings.theme ||
      currency !== settings.currency ||
      language !== settings.language ||
      dateFormat !== settings.dateFormat ||
      firstDayOfWeek !== settings.firstDayOfWeek,
    [theme, currency, language, dateFormat, firstDayOfWeek, settings]
  );

  const themeOptions: ThemeOptionItem[] = useMemo(
    () => [
      { value: 'light', label: t('settings.themeLight') },
      { value: 'dark', label: t('settings.themeDark') },
      { value: 'system', label: t('settings.themeSystem') },
    ],
    [t]
  );

  const currencyOptions = useMemo(() => {
    const base = PRIMARY_CURRENCY_OPTIONS.map((item) => ({
      value: item.value,
      label: t(item.labelKey),
    }));
    if (!base.some((opt) => opt.value === currency)) {
      base.push({
        value: currency,
        label: EXTRA_CURRENCY_LABELS[currency] ?? currency,
      });
    }
    return base;
  }, [currency, t]);

  const dateFormatOptions = useMemo(() => {
    const base = [...PRIMARY_DATE_FORMATS];
    if (dateFormat === 'MMM D, YYYY') {
      base.push({ value: 'MMM D, YYYY', label: t('settings.dateFormatLegacy') });
    }
    return base;
  }, [dateFormat, t]);

  const formattedSampleAmount = useMemo(
    () => formatCurrency(SAMPLE_AMOUNT, currency, language),
    [currency, language]
  );

  const formattedSampleDate = useMemo(
    () => formatDateDisplay(SAMPLE_DATE, dateFormat, language),
    [dateFormat, language]
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError('');
    setSaved(false);

    try {
      await updateSettingsMutation.mutateAsync({
        theme,
        currency,
        language,
        dateFormat,
        firstDayOfWeek,
      });
      setSaved(true);
      toast.success(t('settings.savedToast'));
    } catch (err) {
      setServerError(getErrorMessage(err, t('settings.saveError')));
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <SettingsGroup
        label={t('settings.groupDisplay')}
        footer={
          <>
            <span
              aria-live="polite"
              className="text-xs font-medium text-success text-center md:text-left"
            >
              {saved ? t('settings.saved') : ''}
            </span>
            <Button
              type="submit"
              isDisabled={updateSettingsMutation.isPending || !isDirty}
              className="w-full md:w-auto min-h-11 md:min-h-9"
            >
              {updateSettingsMutation.isPending
                ? t('settings.saving')
                : t('settings.savePreferences')}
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
          title={t('settings.themeLabel')}
          description={t('settings.themeHint')}
          labelId={themeLabelId}
        >
          <ThemeSegmentedControl
            ariaLabelledBy={themeLabelId}
            ariaLabel={t('settings.themeAria')}
            value={theme}
            options={themeOptions}
            onChange={(nextTheme) => {
              setSaved(false);
              setServerError('');
              setTheme(nextTheme);
            }}
          />
        </SettingsFieldRow>

        <SettingsFieldRow
          title={t('settings.currency')}
          description={t('settings.currencyHint')}
          htmlFor="settings-currency"
        >
          <Select
            aria-label={t('settings.currency')}
            selectedKey={currency}
            onSelectionChange={(key) => {
              if (key !== null) {
                setSaved(false);
                setServerError('');
                setCurrency(String(key) as SupportedCurrency);
              }
            }}
          >
            <SelectTrigger id="settings-currency" className="min-h-11 md:min-h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {currencyOptions.map((opt) => (
                <SelectItem key={opt.value} id={opt.value} textValue={opt.label}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingsFieldRow>

        <SettingsFieldRow
          title={t('settings.language')}
          description={t('settings.languageHint')}
          htmlFor="settings-language"
        >
          <Select
            aria-label={t('settings.language')}
            selectedKey={language}
            onSelectionChange={(key) => {
              if (key !== null) {
                setSaved(false);
                setServerError('');
                setLanguage(String(key) as SupportedLanguage);
              }
            }}
          >
            <SelectTrigger id="settings-language" className="min-h-11 md:min-h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGE_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} id={opt.value} textValue={opt.label}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingsFieldRow>

        <SettingsFieldRow
          title={t('settings.dateFormat')}
          description={t('settings.dateFormatHint')}
          htmlFor="settings-date-format"
        >
          <Select
            aria-label={t('settings.dateFormat')}
            selectedKey={dateFormat}
            onSelectionChange={(key) => {
              if (key !== null) {
                setSaved(false);
                setServerError('');
                setDateFormat(String(key) as SupportedDateFormat);
              }
            }}
          >
            <SelectTrigger id="settings-date-format" className="min-h-11 md:min-h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {dateFormatOptions.map((opt) => (
                <SelectItem key={opt.value} id={opt.value} textValue={opt.label}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingsFieldRow>

        <SettingsFieldRow
          title={t('settings.firstDayOfWeek')}
          description={t('settings.firstDayOfWeekHint')}
          htmlFor="settings-first-day"
        >
          <Select
            aria-label={t('settings.firstDayOfWeek')}
            selectedKey={String(firstDayOfWeek)}
            onSelectionChange={(key) => {
              if (key !== null) {
                setSaved(false);
                setServerError('');
                setFirstDayOfWeek(Number(key) as FirstDayOfWeek);
              }
            }}
          >
            <SelectTrigger id="settings-first-day" className="min-h-11 md:min-h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem id="1" textValue={t('settings.monday')}>
                {t('settings.monday')}
              </SelectItem>
              <SelectItem id="0" textValue={t('settings.sunday')}>
                {t('settings.sunday')}
              </SelectItem>
              <SelectItem id="6" textValue={t('settings.saturday')}>
                {t('settings.saturday')}
              </SelectItem>
            </SelectContent>
          </Select>
        </SettingsFieldRow>

        <SettingsFieldRow
          title={t('settings.preview')}
          description={t('settings.previewHint')}
        >
          <div className="min-h-11 md:min-h-10 w-full px-3.5 py-2 rounded-lg bg-subtle/60 border border-line flex items-center justify-between gap-3">
            <span className="font-serif text-base font-semibold tabular-nums text-ink">
              {formattedSampleAmount}
            </span>
            <span className="text-sm text-ink-secondary tabular-nums">
              {formattedSampleDate}
            </span>
          </div>
        </SettingsFieldRow>
      </SettingsGroup>
    </form>
  );
}

export default function PreferencesTabContent() {
  const { t } = useTranslation();
  const {
    data: settings,
    isPending: loading,
    error: queryError,
    refetch,
  } = useUserSettingsQuery();

  const loadError = queryError ? getErrorMessage(queryError) : null;

  if (loadError && !settings) {
    return (
      <div
        role="alert"
        className="rounded-lg bg-danger-bg border border-danger-line px-4 py-3 text-sm text-danger flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
      >
        <span>{loadError}</span>
        <Button
          type="button"
          variant="outline"
          onPress={() => void refetch()}
          className="w-full sm:w-auto min-h-11 md:min-h-9"
        >
          {t('common.retry')}
        </Button>
      </div>
    );
  }

  if (loading && !settings) {
    return <CardSkeleton rows={6} />;
  }

  if (!settings) return null;

  return (
    <DisplayPreferencesForm
      key={`${settings.id}-${settings.updatedAt ?? ''}`}
      settings={settings}
    />
  );
}
