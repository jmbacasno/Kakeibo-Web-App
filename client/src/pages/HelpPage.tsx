import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpenCheck,
  CalendarRange,
  History,
  LayoutDashboard,
  Printer,
  Receipt,
  Settings,
} from 'lucide-react';
import { PILLAR_APPEARANCE } from '../features/expenses/pillarAppearance';
import { useTranslation } from '../services/i18n';
import { KakeiboCategory } from '../types/models';
import { KAKEIBO_PILLARS } from '../utils/formatters';

type HelpTopic = 'all' | 'what' | 'process' | 'tips' | 'app';

const PILLAR_EXAMPLES_KEY: Record<KakeiboCategory, string> = {
  NEEDS: 'help.pillarsExamplesNeeds',
  WANTS: 'help.pillarsExamplesWants',
  CULTURE: 'help.pillarsExamplesCulture',
  UNEXPECTED: 'help.pillarsExamplesUnexpected',
};

export default function HelpPage() {
  const { t, currentLanguage } = useTranslation();
  const [activeTopic, setActiveTopic] = useState<HelpTopic>('all');

  const showSection = (topic: Exclude<HelpTopic, 'all'>) =>
    activeTopic === 'all' || activeTopic === topic;

  const topicTabs: Array<{ id: HelpTopic; labelKey: string }> = [
    { id: 'all', labelKey: 'help.tabAll' },
    { id: 'what', labelKey: 'help.tabWhat' },
    { id: 'process', labelKey: 'help.tabProcess' },
    { id: 'tips', labelKey: 'help.tabTips' },
    { id: 'app', labelKey: 'help.tabApp' },
  ];

  const coreQuestions = [
    { num: '01.', titleKey: 'help.q1Title', descKey: 'help.q1Desc' },
    { num: '02.', titleKey: 'help.q2Title', descKey: 'help.q2Desc' },
    { num: '03.', titleKey: 'help.q3Title', descKey: 'help.q3Desc' },
    { num: '04.', titleKey: 'help.q4Title', descKey: 'help.q4Desc' },
  ];

  const processSteps = [
    {
      labelKey: 'help.step1Label',
      titleKey: 'help.step1Title',
      descKey: 'help.step1Desc',
      actionKey: 'help.step1Action',
      to: '/plan',
      icon: CalendarRange,
    },
    {
      labelKey: 'help.step2Label',
      titleKey: 'help.step2Title',
      descKey: 'help.step2Desc',
      actionKey: 'help.step2Action',
      to: '/expenses',
      icon: Receipt,
    },
    {
      labelKey: 'help.step3Label',
      titleKey: 'help.step3Title',
      descKey: 'help.step3Desc',
      actionKey: 'help.step3Action',
      to: '/dashboard',
      icon: LayoutDashboard,
    },
    {
      labelKey: 'help.step4Label',
      titleKey: 'help.step4Title',
      descKey: 'help.step4Desc',
      actionKey: 'help.step4Action',
      to: '/reflections',
      icon: BookOpenCheck,
    },
  ];

  const practicalTips = [
    { num: '01.', titleKey: 'help.tip1Title', descKey: 'help.tip1Desc' },
    { num: '02.', titleKey: 'help.tip2Title', descKey: 'help.tip2Desc' },
    { num: '03.', titleKey: 'help.tip3Title', descKey: 'help.tip3Desc' },
    { num: '04.', titleKey: 'help.tip4Title', descKey: 'help.tip4Desc' },
    { num: '05.', titleKey: 'help.tip5Title', descKey: 'help.tip5Desc' },
    { num: '06.', titleKey: 'help.tip6Title', descKey: 'help.tip6Desc' },
  ];

  const appFeatures = [
    {
      titleKey: 'help.appPeriodTitle',
      descKey: 'help.appPeriodDesc',
      icon: CalendarRange,
      to: '/dashboard',
      actionKey: 'nav.dashboard',
    },
    {
      titleKey: 'help.appPlanTitle',
      descKey: 'help.appPlanDesc',
      icon: CalendarRange,
      to: '/plan',
      actionKey: 'nav.monthlyPlan',
    },
    {
      titleKey: 'help.appExpensesTitle',
      descKey: 'help.appExpensesDesc',
      icon: Receipt,
      to: '/expenses',
      actionKey: 'nav.expenses',
    },
    {
      titleKey: 'help.appSealTitle',
      descKey: 'help.appSealDesc',
      icon: BookOpenCheck,
      to: '/reflections',
      actionKey: 'nav.reflections',
    },
    {
      titleKey: 'help.appHistoryTitle',
      descKey: 'help.appHistoryDesc',
      icon: History,
      to: '/history',
      actionKey: 'nav.history',
    },
    {
      titleKey: 'help.appPrintTitle',
      descKey: 'help.appPrintDesc',
      icon: Printer,
      to: '/print',
      actionKey: 'nav.print',
    },
    {
      titleKey: 'help.appSettingsTitle',
      descKey: 'help.appSettingsDesc',
      icon: Settings,
      to: '/settings',
      actionKey: 'nav.settings',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="font-serif text-2xl font-semibold text-ink">{t('help.title')}</h2>
          <p className="text-xs text-ink-muted mt-1 leading-relaxed">{t('help.subtitle')}</p>
        </div>

        <div
          role="tablist"
          aria-label={t('help.topicsAria')}
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-subtle rounded-lg"
        >
          {topicTabs.map((tab) => {
            const isActive = activeTopic === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTopic(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {t(tab.labelKey)}
              </button>
            );
          })}
        </div>
      </div>

      {/* 01. What is Kakeibo? */}
      {showSection('what') && (
        <section className="bg-surface border border-line rounded-xl p-6 space-y-6">
          <div className="border-b border-line pb-4 max-w-3xl">
            <h3 className="text-base font-semibold text-ink">{t('help.whatTitle')}</h3>
            <p className="text-sm text-ink-secondary mt-2 leading-relaxed">{t('help.whatLead')}</p>
            <p className="text-sm text-ink-muted mt-2 leading-relaxed">{t('help.whatBody')}</p>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-ink">{t('help.formulaHeading')}</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-line bg-surface-muted rounded-lg">
              <div className="p-4">
                <p className="text-xs text-ink-muted">{t('help.formulaIncome')}</p>
                <p className="mt-1 text-sm font-mono tabular-nums font-semibold text-success-accent">
                  + {t('dashboard.income')}
                </p>
              </div>
              <div className="p-4">
                <p className="text-xs text-ink-muted">{t('help.formulaFixed')}</p>
                <p className="mt-1 text-sm font-mono tabular-nums font-semibold text-ink">
                  − {t('dashboard.fixedExpenses')}
                </p>
              </div>
              <div className="p-4">
                <p className="text-xs text-ink-muted">{t('help.formulaSavings')}</p>
                <p className="mt-1 text-sm font-mono tabular-nums font-semibold text-accent-text">
                  − {t('dashboard.savingsGoal')}
                </p>
              </div>
              <div className="p-4">
                <p className="text-xs text-ink-muted">{t('help.formulaSpendable')}</p>
                <p className="mt-1 text-sm font-mono tabular-nums font-semibold text-ink">
                  = {t('dashboard.spendable')}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-line">
            <div>
              <h4 className="text-sm font-semibold text-ink">{t('help.pillarsHeading')}</h4>
              <p className="text-xs text-ink-muted mt-1">{t('help.pillarsLead')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 divide-y md:divide-y-0 divide-line">
              {KAKEIBO_PILLARS.map((pillar) => {
                const appearance = PILLAR_APPEARANCE[pillar.key];
                const PillarIcon = appearance.icon;
                return (
                  <div key={pillar.key} className="py-3.5 flex items-start gap-3">
                    <div
                      className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${appearance.iconBoxClass}`}
                      aria-hidden="true"
                    >
                      <PillarIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink">
                        {t(`pillars.${pillar.key}.label`)}
                        {currentLanguage !== 'ja' && (
                          <span className="text-xs font-normal text-ink-muted ml-1.5">
                            · {pillar.jp}
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-ink-secondary mt-0.5 leading-relaxed">
                        {t(PILLAR_EXAMPLES_KEY[pillar.key])}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-line">
            <h4 className="text-sm font-semibold text-ink">{t('help.questionsHeading')}</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {coreQuestions.map((q) => (
                <div key={q.num} className="space-y-1">
                  <p className="text-xs font-mono tabular-nums text-ink-muted">{q.num}</p>
                  <p className="text-sm font-medium text-ink">{t(q.titleKey)}</p>
                  <p className="text-xs text-ink-muted leading-relaxed">{t(q.descKey)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 02. The Monthly Process */}
      {showSection('process') && (
        <section className="bg-surface border border-line rounded-xl p-6 space-y-5">
          <div className="border-b border-line pb-4 max-w-2xl">
            <h3 className="text-base font-semibold text-ink">{t('help.processTitle')}</h3>
            <p className="text-xs text-ink-muted mt-1 leading-relaxed">{t('help.processLead')}</p>
          </div>

          <div className="divide-y divide-line">
            {processSteps.map((step) => {
              const StepIcon = step.icon;
              return (
                <div
                  key={step.labelKey}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0 max-w-3xl">
                    <div
                      className="mt-0.5 w-8 h-8 rounded-lg bg-subtle text-ink-secondary flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      <StepIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-ink-muted">{t(step.labelKey)}</p>
                      <h4 className="text-sm font-semibold text-ink mt-0.5">{t(step.titleKey)}</h4>
                      <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                        {t(step.descKey)}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={step.to}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-text hover:underline whitespace-nowrap shrink-0 self-start sm:self-center"
                  >
                    <span>{t(step.actionKey)}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 03. Practical Kakeibo Tips */}
      {showSection('tips') && (
        <section className="bg-surface border border-line rounded-xl p-6 space-y-5">
          <div className="border-b border-line pb-4 max-w-2xl">
            <h3 className="text-base font-semibold text-ink">{t('help.tipsTitle')}</h3>
            <p className="text-xs text-ink-muted mt-1 leading-relaxed">{t('help.tipsLead')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
            {practicalTips.map((tip) => (
              <div key={tip.num} className="space-y-1.5">
                <p className="text-sm font-semibold text-ink">
                  <span className="font-mono tabular-nums text-xs text-ink-muted mr-1.5">
                    {tip.num}
                  </span>
                  {t(tip.titleKey)}
                </p>
                <p className="text-xs text-ink-secondary leading-relaxed">{t(tip.descKey)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 04. How to Use This App */}
      {showSection('app') && (
        <section className="bg-surface border border-line rounded-xl p-6 space-y-5">
          <div className="border-b border-line pb-4 max-w-2xl">
            <h3 className="text-base font-semibold text-ink">{t('help.appTitle')}</h3>
            <p className="text-xs text-ink-muted mt-1 leading-relaxed">{t('help.appLead')}</p>
          </div>

          <div className="divide-y divide-line">
            {appFeatures.map((feat) => {
              const FeatIcon = feat.icon;
              return (
                <div
                  key={feat.titleKey}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0 max-w-3xl">
                    <div
                      className="mt-0.5 w-8 h-8 rounded-lg bg-accent-soft text-accent-text flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      <FeatIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-ink">{t(feat.titleKey)}</h4>
                      <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                        {t(feat.descKey)}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={feat.to}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-text hover:underline whitespace-nowrap shrink-0 self-start sm:mt-1"
                  >
                    <span>{t(feat.actionKey)}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
