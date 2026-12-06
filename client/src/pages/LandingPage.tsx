import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Monitor, Smartphone } from 'lucide-react';
import { Image } from '../components/ui/common';
import { useAuth } from '../features/auth/authQueries';
import { useTranslation } from '../services/i18n';

// Replace undefined with screenshot URLs (e.g. '/images/hero-reflection.png') once assets are ready.
const LANDING_PREVIEW_IMAGES = {
  heroReflection: undefined as string | undefined,
  desktop: undefined as string | undefined,
  mobile: undefined as string | undefined,
};

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function PreviewImageFallback({
  label,
  title,
  placeholder,
  icon: Icon,
}: {
  label: string;
  title: string;
  placeholder: string;
  icon: typeof BookOpen;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className="flex h-full w-full flex-col items-center justify-center gap-2 bg-subtle/60 px-6 text-center text-ink-secondary"
    >
      <Icon className="size-8" aria-hidden="true" />
      <p className="font-serif text-sm font-semibold text-ink">{title}</p>
      <p className="text-xs text-ink-secondary">{placeholder}</p>
    </div>
  );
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

            {/* Right side: Reflection image */}
            <div className="lg:col-span-6">
              <Image
                src={LANDING_PREVIEW_IMAGES.heroReflection}
                alt={t('landing.heroReflectionAlt')}
                aspect="4/3"
                wrapperClassName="w-full rounded-sm border border-line paper-sheet paper-shadow"
                fallback={
                  <PreviewImageFallback
                    label={t('landing.heroReflectionAlt')}
                    title={t('landing.heroCardTitle')}
                    placeholder={t('landing.previewPlaceholder')}
                    icon={BookOpen}
                  />
                }
              />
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

        {/* 4. Product preview */}
        <section id="preview" className="max-w-[1040px] mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <div className="max-w-2xl">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink text-balance">
              {t('landing.previewTitle')}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-ink-secondary leading-relaxed">
              {t('landing.previewSubtitle')}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left: Desktop dashboard screenshot */}
            <div className="lg:col-span-8">
              <Image
                src={LANDING_PREVIEW_IMAGES.desktop}
                alt={t('landing.previewDesktopAlt')}
                aspect="video"
                wrapperClassName="w-full rounded-xl border border-line bg-surface paper-shadow"
                fallback={
                  <PreviewImageFallback
                    label={t('landing.previewDesktopAlt')}
                    title={t('landing.previewBrowserTitle')}
                    placeholder={t('landing.previewPlaceholder')}
                    icon={Monitor}
                  />
                }
              />
            </div>

            {/* Right: Mobile screenshot */}
            <div className="lg:col-span-4 flex justify-center">
              <Image
                src={LANDING_PREVIEW_IMAGES.mobile}
                alt={t('landing.previewMobileAlt')}
                aspect="3/4"
                wrapperClassName="w-full max-w-[280px] rounded-[24px] border border-line bg-surface paper-shadow"
                fallback={
                  <PreviewImageFallback
                    label={t('landing.previewMobileAlt')}
                    title={t('landing.previewPhoneTitle')}
                    placeholder={t('landing.previewPlaceholder')}
                    icon={Smartphone}
                  />
                }
              />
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
