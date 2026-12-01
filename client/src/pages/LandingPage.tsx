import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ScrollArea } from '../components/ui/common';
import { useAuth } from '../features/auth/authQueries';
import LanguageSwitcher from '../features/settings/components/LanguageSwitcher';
import ThemeSwitcher from '../features/theme/components/ThemeSwitcher';
import { useTranslation } from '../services/i18n';

const DONUT_SEGMENTS = [
  { label: 'Needs', pct: 45, offset: 0, stroke: 'var(--pillar-needs)' },
  { label: 'Wants', pct: 25, offset: -45, stroke: 'var(--pillar-wants)' },
  { label: 'Culture', pct: 15, offset: -70, stroke: 'var(--pillar-culture)' },
  { label: 'Unexpected', pct: 15, offset: -85, stroke: 'var(--pillar-unexpected)' },
];

const HEATMAP_TONE_CLASSES = [
  'bg-subtle',
  'bg-accent/25',
  'bg-accent/15',
  'bg-accent/60',
  'bg-accent/30',
  'bg-accent/85',
  'bg-accent/45',
  'bg-accent/20',
  'bg-accent/50',
  'bg-accent/70',
  'bg-subtle',
  'bg-accent/55',
  'bg-accent/30',
  'bg-accent/90',
  'bg-accent/25',
  'bg-subtle',
  'bg-accent/60',
  'bg-accent/40',
  'bg-accent/80',
  'bg-accent/20',
  'bg-accent/50',
  'bg-accent/30',
  'bg-accent/70',
  'bg-accent/20',
  'bg-accent/40',
  'bg-accent/75',
  'bg-accent/25',
  'bg-accent/50',
];

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export default function LandingPage() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const startTarget = isAuthenticated ? '/dashboard' : '/signup';

  const stats = useMemo(
    () => [
      { value: '4', label: t('landing.stat1') },
      { value: '0', label: t('landing.stat2') },
      { value: '1', label: t('landing.stat3') },
      { value: '100%', label: t('landing.stat4') },
    ],
    [t]
  );

  const heroRows = useMemo(
    () => [
      { label: t('landing.heroIncome'), amount: '₱ 42,000', dotClass: 'bg-success-accent' },
      { label: t('landing.heroFixed'), amount: '₱ 18,500', dotClass: 'bg-danger-accent' },
      { label: t('landing.heroSavingsGoal'), amount: '₱ 8,000', dotClass: 'bg-info-accent' },
      { label: t('landing.heroLeftToSpend'), amount: '₱ 15,500', dotClass: 'bg-accent-needs' },
    ],
    [t]
  );

  const previewBars = useMemo(
    () => [
      { name: t('landing.previewNeeds'), pct: 78, barClass: 'bg-accent-needs w-[78%]' },
      { name: t('landing.previewWants'), pct: 92, barClass: 'bg-accent-wants w-[92%]' },
      { name: t('landing.previewCulture'), pct: 40, barClass: 'bg-accent-culture w-[40%]' },
      { name: t('landing.previewUnexpected'), pct: 25, barClass: 'bg-accent-unexpected w-[25%]' },
    ],
    [t]
  );

  const categoryCards = useMemo(
    () => [
      {
        jp: '必要',
        title: t('landing.previewNeeds'),
        desc: t('landing.catNeedsDesc'),
        topBarClass: 'bg-accent-needs',
      },
      {
        jp: '欲しい',
        title: t('landing.previewWants'),
        desc: t('landing.catWantsDesc'),
        topBarClass: 'bg-accent-wants',
      },
      {
        jp: '教養',
        title: t('landing.previewCulture'),
        desc: t('landing.catCultureDesc'),
        topBarClass: 'bg-accent-culture',
      },
      {
        jp: '予想外',
        title: t('landing.previewUnexpected'),
        desc: t('landing.catUnexpectedDesc'),
        topBarClass: 'bg-accent-unexpected',
      },
    ],
    [t]
  );

  const ritualSteps = useMemo(
    () => [
      { title: t('landing.step1Title'), desc: t('landing.step1Desc') },
      { title: t('landing.step2Title'), desc: t('landing.step2Desc') },
      { title: t('landing.step3Title'), desc: t('landing.step3Desc') },
      { title: t('landing.step4Title'), desc: t('landing.step4Desc') },
    ],
    [t]
  );

  const featureCards = useMemo(
    () => [
      { title: t('landing.feat1Title'), desc: t('landing.feat1Desc') },
      { title: t('landing.feat2Title'), desc: t('landing.feat2Desc') },
      { title: t('landing.feat3Title'), desc: t('landing.feat3Desc') },
      { title: t('landing.feat4Title'), desc: t('landing.feat4Desc') },
      { title: t('landing.feat5Title'), desc: t('landing.feat5Desc') },
      { title: t('landing.feat6Title'), desc: t('landing.feat6Desc') },
    ],
    [t]
  );

  const typicalItems = useMemo(
    () => [
      t('landing.typical1'),
      t('landing.typical2'),
      t('landing.typical3'),
      t('landing.typical4'),
    ],
    [t]
  );

  const kakeiboItems = useMemo(
    () => [
      t('landing.kakeibo1'),
      t('landing.kakeibo2'),
      t('landing.kakeibo3'),
      t('landing.kakeibo4'),
    ],
    [t]
  );

  const faqItems = useMemo(
    () => [
      { q: t('landing.faq1Q'), a: t('landing.faq1A') },
      { q: t('landing.faq2Q'), a: t('landing.faq2A') },
      { q: t('landing.faq3Q'), a: t('landing.faq3A') },
      { q: t('landing.faq4Q'), a: t('landing.faq4A') },
      { q: t('landing.faq5Q'), a: t('landing.faq5A') },
    ],
    [t]
  );

  const heatmapCells = useMemo(
    () =>
      HEATMAP_TONE_CLASSES.map((toneClass, idx) => ({
        day: idx + 1,
        toneClass,
      })),
    []
  );

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink font-sans pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      {/* 1. Nav */}
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur-sm">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link
            to="/"
            className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-ink whitespace-nowrap shrink-0"
          >
            家計簿 <span className="text-[#c94a3f] dark:text-[#e07a6e]">Kakeibo</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher />
            <ThemeSwitcher className="hidden md:grid" />
            <Link
              to={startTarget}
              className="inline-flex items-center justify-center px-3.5 sm:px-4 py-2 text-xs font-medium rounded-lg bg-accent hover:bg-accent-hover text-white transition-colors whitespace-nowrap shrink-0"
            >
              {isAuthenticated ? t('landing.dashboard') : t('landing.getStarted')}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* 2. Hero (two columns) */}
        <section className="max-w-[1040px] mx-auto px-4 sm:px-6 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium tracking-wide text-ink-muted">
                {t('landing.eyebrow')}
              </p>

              <h1 className="mt-3 font-serif font-semibold text-[clamp(2.15rem,4vw,3.25rem)] text-ink leading-[1.14] text-balance">
                {t('landing.heroTitleStart')}
                <span className="text-[#3F6B5A] dark:text-[#84BEAA]">
                  {t('landing.heroTitleAccent')}
                </span>
                {t('landing.heroTitleEnd')}
              </h1>

              <p className="mt-5 text-base text-ink-secondary leading-relaxed max-w-lg">
                {t('landing.heroLead')}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to={startTarget}
                  className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium rounded-lg bg-accent hover:bg-accent-hover text-white transition-colors whitespace-nowrap shrink-0"
                >
                  {t('landing.startFirstMonth')}
                </Link>

                <a
                  href="#how"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('how');
                  }}
                  className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium rounded-lg bg-surface border border-line-strong text-ink hover:bg-subtle transition-colors whitespace-nowrap shrink-0"
                >
                  {t('landing.howItWorks')}
                </a>
              </div>

              {!isAuthenticated && (
                <p className="mt-4 text-xs text-ink-muted">
                  {t('landing.alreadyKeeping')}{' '}
                  <Link
                    to="/signin"
                    className="font-medium text-ink underline underline-offset-4 hover:text-accent-text"
                  >
                    {t('landing.signIn')}
                  </Link>
                </p>
              )}
            </div>

            {/* Right side: Ruled-paper card */}
            <div className="lg:col-span-6">
              <div className="relative paper-sheet paper-shadow border border-line rounded-sm p-6 sm:p-8 overflow-hidden">
                <div className="flex items-center justify-between pb-4 border-b border-line">
                  <h2 className="font-serif text-lg font-semibold text-ink">
                    {t('landing.heroCardTitle')}
                  </h2>
                  <span className="text-xs text-ink-muted">{t('landing.heroCardBadge')}</span>
                </div>

                <div className="paper-ruled-lines pt-1 pb-2">
                  {heroRows.map((row) => (
                    <div
                      key={row.label}
                      className="h-[28px] flex items-center justify-between gap-4 text-sm"
                    >
                      <span className="inline-flex items-center gap-2.5 text-ink">
                        <span
                          aria-hidden="true"
                          className={`w-2 h-2 rounded-full shrink-0 ${row.dotClass}`}
                        />
                        <span>{row.label}</span>
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-ink">
                        {row.amount}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-dashed border-line pr-24">
                  <p className="font-serif italic text-sm text-ink-secondary leading-relaxed">
                    {t('landing.heroQuote')}
                  </p>
                </div>

                {/* Rotated circular red hanko stamp */}
                <div
                  role="img"
                  aria-label={t('landing.hankoAria')}
                  className="absolute bottom-5 right-5 w-16 h-16 rounded-full border-2 border-[#c94a3f]/90 dark:border-[#e07a6e]/90 bg-[#c94a3f]/[0.05] dark:bg-[#e07a6e]/[0.08] text-[#c94a3f] dark:text-[#e07a6e] flex items-center justify-center -rotate-12 select-none"
                >
                  <span className="font-serif text-[11px] font-bold tracking-wider leading-tight text-center px-1">
                    振り返り済
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Stats strip */}
        <section className="max-w-[1040px] mx-auto px-4 sm:px-6 pb-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 bg-surface border border-line rounded-xl paper-shadow p-6">
            {stats.map((item) => (
              <div key={item.label} className="text-center sm:text-left">
                <p className="font-serif text-2xl sm:text-3xl font-semibold tabular-nums text-ink">
                  {item.value}
                </p>
                <p className="mt-1 text-xs sm:text-sm text-ink-muted">{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Wave divider (CSS radial-gradient seigaiha) */}
        <div aria-hidden="true" className="max-w-[1040px] mx-auto px-4 sm:px-6 py-4">
          <div className="seigaiha-divider rounded-full overflow-hidden" />
        </div>

        {/* 5. Product preview */}
        <section id="preview" className="max-w-[1040px] mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <div className="max-w-2xl">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink text-balance">
              {t('landing.previewTitle')}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-ink-secondary leading-relaxed">
              {t('landing.previewSubtitle')}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Browser window mockup */}
            <div className="lg:col-span-8 bg-surface border border-line rounded-xl paper-shadow overflow-hidden flex flex-col">
              {/* Browser top bar */}
              <div className="px-4 py-2.5 border-b border-line bg-surface-muted flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-accent-wants/75" />
                <span className="w-2.5 h-2.5 rounded-full bg-accent-unexpected/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-accent-culture/80" />
                <span className="ml-3 text-[11px] text-ink-muted">
                  {t('landing.previewBrowserTitle')}
                </span>
              </div>

              <div className="flex-1 grid grid-cols-1 sm:grid-cols-12">
                {/* Slim side nav */}
                <aside className="sm:col-span-3 border-b sm:border-b-0 sm:border-r border-line bg-surface p-4 text-xs min-w-0">
                  <ScrollArea className="overflow-x-auto overflow-y-hidden sm:overflow-visible">
                    <div className="flex sm:flex-col gap-3 sm:gap-1.5">
                      <span className="font-serif font-semibold text-ink whitespace-nowrap sm:mb-2">
                        家計簿
                      </span>
                      <span className="px-2.5 py-1.5 rounded-lg bg-accent-soft text-accent-text font-medium whitespace-nowrap">
                        {t('landing.previewNavDashboard')}
                      </span>
                      <span className="px-2.5 py-1.5 text-ink-secondary whitespace-nowrap">
                        {t('landing.previewNavPlan')}
                      </span>
                      <span className="px-2.5 py-1.5 text-ink-secondary whitespace-nowrap">
                        {t('landing.previewNavExpenses')}
                      </span>
                      <span className="px-2.5 py-1.5 text-ink-secondary whitespace-nowrap">
                        {t('landing.previewNavReflection')}
                      </span>
                    </div>
                  </ScrollArea>
                </aside>

                {/* Main dashboard preview */}
                <div className="sm:col-span-9 p-5 bg-canvas/50 space-y-5">
                  {/* Three summary cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="paper-sheet paper-shadow rounded-sm border border-line p-3.5">
                      <p className="text-[11px] text-ink-muted">{t('landing.previewIncome')}</p>
                      <p className="mt-1 font-mono text-base font-semibold tabular-nums text-ink">
                        ₱ 42,000
                      </p>
                    </div>
                    <div className="paper-sheet paper-shadow rounded-sm border border-line p-3.5">
                      <p className="text-[11px] text-ink-muted">
                        {t('landing.previewSpentSoFar')}
                      </p>
                      <p className="mt-1 font-mono text-base font-semibold tabular-nums text-ink">
                        ₱ 11,240
                      </p>
                    </div>
                    <div className="paper-sheet paper-shadow rounded-sm border border-line p-3.5">
                      <p className="text-[11px] text-ink-muted">{t('landing.previewSaved')}</p>
                      <p className="mt-1 font-mono text-base font-semibold tabular-nums text-success">
                        ₱ 8,000
                      </p>
                    </div>
                  </div>

                  {/* Donut + Progress bars */}
                  <div className="paper-sheet paper-shadow rounded-sm border border-line p-4 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                    <div className="md:col-span-5 flex flex-col items-center">
                      <svg
                        viewBox="0 0 42 42"
                        className="w-32 h-32 -rotate-90"
                        role="img"
                        aria-label={t('landing.previewDonutAria')}
                      >
                        <circle
                          cx="21"
                          cy="21"
                          r="15.9155"
                          fill="transparent"
                          stroke="var(--border-default)"
                          strokeWidth="5.2"
                        />
                        {DONUT_SEGMENTS.map((seg) => (
                          <circle
                            key={seg.label}
                            cx="21"
                            cy="21"
                            r="15.9155"
                            fill="transparent"
                            stroke={seg.stroke}
                            strokeWidth="5.2"
                            strokeDasharray={`${seg.pct} ${100 - seg.pct}`}
                            strokeDashoffset={seg.offset}
                          />
                        ))}
                      </svg>
                      <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-ink-muted">
                        <span>{t('landing.previewNeeds')} 45%</span>
                        <span>{t('landing.previewWants')} 25%</span>
                        <span>{t('landing.previewCulture')} 15%</span>
                        <span>{t('landing.previewUnexpected')} 15%</span>
                      </div>
                    </div>

                    <div className="md:col-span-7 space-y-3">
                      {previewBars.map((bar) => (
                        <div key={bar.name} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-ink font-medium">{bar.name}</span>
                            <span className="font-mono tabular-nums text-ink-muted">
                              {bar.pct}%
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-subtle overflow-hidden">
                            <div className={`h-full rounded-full ${bar.barClass}`} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 7-column daily spending heatmap */}
                  <div className="paper-sheet paper-shadow rounded-sm border border-line p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-medium text-ink-muted">
                        {t('landing.previewHeatmapTitle')}
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        {t('landing.previewHeatmapWeeks')}
                      </span>
                    </div>
                    <div className="grid grid-cols-7 gap-1.5">
                      {heatmapCells.map((cell) => (
                        <div
                          key={cell.day}
                          title={t('landing.previewHeatmapDay', { day: cell.day })}
                          className={`h-5 rounded-[4px] ${cell.toneClass}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Dark rounded phone mockup */}
            <div className="lg:col-span-4 flex justify-center">
              <div className="w-full max-w-[300px] rounded-[28px] bg-[#1E1D1A] p-3 paper-shadow border border-[#36332D] flex flex-col">
                <div className="mx-auto mb-2.5 w-14 h-1.5 rounded-full bg-[#423E38]" />
                <div className="relative flex-1 rounded-[20px] paper-sheet border border-line p-5 flex flex-col justify-between overflow-hidden">
                  <div>
                    <p className="font-serif text-base font-semibold text-ink pb-2 border-b border-line">
                      {t('landing.previewPhoneTitle')}
                    </p>
                    <div className="paper-ruled-lines mt-2 text-[13px] font-serif italic text-ink-secondary">
                      <p className="leading-[28px]">{t('landing.previewPhoneLine1')}</p>
                      <p className="leading-[28px]">{t('landing.previewPhoneLine2')}</p>
                      <p className="leading-[28px]">{t('landing.previewPhoneLine3')}</p>
                      <p className="leading-[28px]">{t('landing.previewPhoneLine4')}</p>
                    </div>
                  </div>

                  <div className="pt-6 flex justify-end">
                    <div
                      role="img"
                      aria-label={t('landing.hankoAria')}
                      className="w-12 h-12 rounded-full border-2 border-[#c94a3f]/90 dark:border-[#e07a6e]/90 bg-[#c94a3f]/[0.05] dark:bg-[#e07a6e]/[0.08] text-[#c94a3f] dark:text-[#e07a6e] flex items-center justify-center -rotate-12 select-none"
                    >
                      <span className="font-serif text-[9px] font-bold tracking-wider text-center leading-tight">
                        振り返り済
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Four categories (band background) */}
        <section className="bg-surface-muted border-y border-line py-14 sm:py-16">
          <div className="max-w-[1040px] mx-auto px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink text-balance">
                {t('landing.categoriesTitle')}
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-ink-secondary leading-relaxed">
                {t('landing.categoriesSubtitle')}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {categoryCards.map((cat) => (
                <div
                  key={cat.jp}
                  className="paper-sheet paper-shadow border border-line rounded-sm overflow-hidden flex flex-col"
                >
                  <div className={`h-1.5 w-full ${cat.topBarClass}`} />
                  <div className="p-5 flex-1">
                    <p className="font-serif text-3xl font-semibold text-ink">{cat.jp}</p>
                    <h3 className="mt-3 text-base font-semibold text-ink">{cat.title}</h3>
                    <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">{cat.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Monthly ritual */}
        <section id="how" className="max-w-[1040px] mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <div className="max-w-2xl">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink text-balance">
              {t('landing.ritualTitle')}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-ink-secondary leading-relaxed">
              {t('landing.ritualSubtitle')}
            </p>
          </div>

          <div className="ritual-steps mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ritualSteps.map((step) => (
              <div
                key={step.title}
                className="ritual-step-card bg-surface border border-line rounded-xl paper-shadow p-5"
              >
                <span className="ritual-step-badge inline-flex items-center justify-center w-8 h-8 rounded-full bg-accent text-white font-serif text-sm font-semibold" />
                <h3 className="mt-4 text-base font-semibold text-ink">{step.title}</h3>
                <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 8. Features (band background) */}
        <section className="bg-surface-muted border-y border-line py-14 sm:py-16">
          <div className="max-w-[1040px] mx-auto px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink text-balance">
                {t('landing.featuresTitle')}
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-ink-secondary leading-relaxed">
                {t('landing.featuresSubtitle')}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {featureCards.map((feature) => (
                <div
                  key={feature.title}
                  className="bg-surface border border-line rounded-xl paper-shadow p-5"
                >
                  <h3 className="text-base font-semibold text-ink">{feature.title}</h3>
                  <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 9. Comparison */}
        <section className="max-w-[1040px] mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <div className="max-w-2xl">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink text-balance">
              {t('landing.compareTitle')}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-ink-secondary leading-relaxed">
              {t('landing.compareSubtitle')}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-surface border border-line rounded-xl paper-shadow p-6">
              <h3 className="font-serif text-lg font-semibold text-ink">
                {t('landing.typicalTitle')}
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-ink-secondary">
                {typicalItems.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span aria-hidden="true" className="font-bold text-danger-accent">
                      –
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="paper-sheet paper-shadow border-2 border-accent rounded-xl p-6">
              <h3 className="font-serif text-lg font-semibold text-ink">
                {t('landing.kakeiboTitle')}
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-ink">
                {kakeiboItems.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span aria-hidden="true" className="font-bold text-success-accent">
                      ✓
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 10. Philosophy quote */}
        <section className="max-w-[760px] mx-auto px-4 sm:px-6 py-10 sm:py-14 text-center">
          <blockquote className="font-serif text-2xl sm:text-4xl font-semibold text-ink leading-snug text-balance">
            {t('landing.quoteStart')}
            <span className="text-[#3F6B5A] dark:text-[#84BEAA]">{t('landing.quoteAccent')}</span>
            {t('landing.quoteEnd')}
          </blockquote>
          <p className="mt-4 text-sm sm:text-base text-ink-secondary leading-relaxed">
            {t('landing.quoteSub')}
          </p>
        </section>

        {/* 11. FAQ (native details/summary, narrow column) */}
        <section className="max-w-[720px] mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="text-center">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink">
              {t('landing.faqTitle')}
            </h2>
            <p className="mt-2 text-sm text-ink-muted">{t('landing.faqSubtitle')}</p>
          </div>

          <div className="mt-8 space-y-3">
            {faqItems.map((item) => (
              <details
                key={item.q}
                className="group bg-surface border border-line rounded-xl px-5 py-4"
              >
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4 text-sm sm:text-base font-medium text-ink">
                  <span>{item.q}</span>
                  <span
                    aria-hidden="true"
                    className="text-ink-muted font-serif text-lg leading-none transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm text-ink-secondary leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 12. Final CTA (band, centered) */}
        <section id="start" className="bg-surface-muted border-t border-line py-14 sm:py-16">
          <div className="max-w-[720px] mx-auto px-4 sm:px-6 text-center">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink text-balance">
              {t('landing.ctaTitle')}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-ink-secondary">
              {t('landing.ctaSubtitle')}
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                to={startTarget}
                className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium rounded-lg bg-accent hover:bg-accent-hover text-white transition-colors whitespace-nowrap shrink-0"
              >
                {isAuthenticated ? t('landing.ctaOpenDashboard') : t('landing.ctaCreate')}
              </Link>

              <a
                href="#how"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('how');
                }}
                className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium rounded-lg bg-surface border border-line-strong text-ink hover:bg-subtle transition-colors whitespace-nowrap shrink-0"
              >
                {t('landing.ctaLearn')}
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* 13. Footer */}
      <footer className="border-t border-line bg-canvas">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-ink-muted">
          <span>{t('landing.copyright')}</span>
          <div className="flex items-center gap-2">
            <Link to={isAuthenticated ? '/help' : '/signin'} className="hover:text-ink">
              {t('landing.footerHelp')}
            </Link>
            <span aria-hidden="true">·</span>
            <a
              href="#how"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('how');
              }}
              className="hover:text-ink"
            >
              {t('landing.footerPrivacy')}
            </a>
            <span aria-hidden="true">·</span>
            <Link to={isAuthenticated ? '/account' : '/signup'} className="hover:text-ink">
              {t('landing.footerContact')}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
