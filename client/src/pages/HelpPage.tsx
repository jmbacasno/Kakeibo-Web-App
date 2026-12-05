import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CalendarRange,
  ChevronDown,
  Copy,
  FileText,
  Home,
  LayoutGrid,
  Lock,
  PieChart,
  Plus,
  Printer,
  Repeat,
  Search,
  Shield,
  SlidersHorizontal,
  TrendingUp,
  UserCircle,
  X,
} from 'lucide-react';
import FurikaeriHankoStamp from '../components/FurikaeriHankoStamp';
import PillarStamp from '../components/PillarStamp';
import { Button } from '../components/ui/common';
import { useTranslation } from '../services/i18n';
import { useSettingsModalStore } from '../stores/settingsModalStore';
import type { KakeiboCategory } from '../types/models';
import { cn } from '../utils/cn';
import { KAKEIBO_PILLARS } from '../utils/formatters';

type HelpSectionId =
  | 'what-is-kakeibo'
  | 'four-categories'
  | 'fixed-expenses'
  | 'month-end-reflection'
  | 'common-questions'
  | 'getting-started'
  | 'recording-expenses'
  | 'reading-your-dashboard'
  | 'printing'
  | 'account-and-settings';

interface TocSectionItem {
  id: HelpSectionId;
  labelKey: string;
}

const TOC_ITEMS: TocSectionItem[] = [
  { id: 'what-is-kakeibo', labelKey: 'help.tocWhat' },
  { id: 'four-categories', labelKey: 'help.tocCategories' },
  { id: 'fixed-expenses', labelKey: 'help.tocFixed' },
  { id: 'month-end-reflection', labelKey: 'help.tocReflection' },
  { id: 'common-questions', labelKey: 'help.tocQuestions' },
  { id: 'getting-started', labelKey: 'help.tocGettingStarted' },
  { id: 'recording-expenses', labelKey: 'help.tocRecording' },
  { id: 'reading-your-dashboard', labelKey: 'help.tocDashboard' },
  { id: 'printing', labelKey: 'help.tocPrinting' },
  { id: 'account-and-settings', labelKey: 'help.tocAccount' },
];

const CATEGORY_DESC_KEY: Record<KakeiboCategory, string> = {
  NEEDS: 'help.needsDesc',
  WANTS: 'help.wantsDesc',
  CULTURE: 'help.cultureDesc',
  UNEXPECTED: 'help.unexpectedDesc',
};

interface HelpSectionHeaderProps {
  num: string;
  title: string;
  subtitle: string;
  divided?: boolean;
}

function HelpSectionHeader({ num, title, subtitle, divided = true }: HelpSectionHeaderProps) {
  return (
    <div className={cn('space-y-1', divided && 'border-b border-line pb-4')}>
      <div className="flex items-baseline gap-2.5">
        <span
          aria-hidden="true"
          className="[font-family:Georgia,ui-serif,serif] text-base font-semibold tabular-nums text-accent-text"
        >
          {num}
        </span>
        <h2 className="font-serif text-xl font-semibold text-ink">{title}</h2>
      </div>
      <p className="text-sm text-ink-secondary leading-relaxed max-w-3xl">{subtitle}</p>
    </div>
  );
}

export default function HelpPage() {
  const { t, currentLanguage } = useTranslation();
  const openSettingsModal = useSettingsModalStore((state) => state.open);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState<HelpSectionId>('what-is-kakeibo');
  const [openFaqIds, setOpenFaqIds] = useState<Record<string, boolean>>({});
  const horizontalNavRef = useRef<HTMLElement | null>(null);

  const monthlySteps = useMemo(
    () => [
      {
        num: '01',
        title: t('help.step1Title'),
        desc: t('help.step1Desc'),
        to: '/plan',
      },
      {
        num: '02',
        title: t('help.step2Title'),
        desc: t('help.step2Desc'),
        to: '/expenses',
      },
      {
        num: '03',
        title: t('help.step3Title'),
        desc: t('help.step3Desc'),
        to: '/dashboard',
      },
      {
        num: '04',
        title: t('help.step4Title'),
        desc: t('help.step4Desc'),
        to: '/reflections',
      },
    ],
    [t]
  );

  const reflectionPrompts = useMemo(
    () => [
      { num: '1.', title: t('help.prompt1Title'), desc: t('help.prompt1Desc') },
      { num: '2.', title: t('help.prompt2Title'), desc: t('help.prompt2Desc') },
      { num: '3.', title: t('help.prompt3Title'), desc: t('help.prompt3Desc') },
      { num: '4.', title: t('help.prompt4Title'), desc: t('help.prompt4Desc') },
    ],
    [t]
  );

  const faqItems = useMemo(
    () => [
      { id: 'faq-categories', question: t('help.faq1Q'), answer: t('help.faq1A') },
      { id: 'faq-overspend', question: t('help.faq2Q'), answer: t('help.faq2A') },
      { id: 'faq-past-month', question: t('help.faq3Q'), answer: t('help.faq3A') },
    ],
    [t]
  );

  const fixedExamples = useMemo(
    () => [
      { label: t('help.fixedRent'), icon: Home },
      { label: t('help.fixedSubscriptions'), icon: Repeat },
      { label: t('help.fixedInsurance'), icon: Shield },
    ],
    [t]
  );

  const gettingStartedSteps = useMemo(
    () => [
      { num: '01', title: t('help.gsStep1Title'), desc: t('help.gsStep1Desc') },
      { num: '02', title: t('help.gsStep2Title'), desc: t('help.gsStep2Desc') },
      { num: '03', title: t('help.gsStep3Title'), desc: t('help.gsStep3Desc') },
    ],
    [t]
  );

  const recordingCards = useMemo(
    () => [
      { title: t('help.recCard1Title'), desc: t('help.recCard1Desc'), icon: Plus },
      { title: t('help.recCard2Title'), desc: t('help.recCard2Desc'), icon: SlidersHorizontal },
      { title: t('help.recCard3Title'), desc: t('help.recCard3Desc'), icon: Copy },
      { title: t('help.recCard4Title'), desc: t('help.recCard4Desc'), icon: Lock },
    ],
    [t]
  );

  const dashboardCards = useMemo(
    () => [
      { title: t('help.dashCard1Title'), desc: t('help.dashCard1Desc'), icon: LayoutGrid },
      { title: t('help.dashCard2Title'), desc: t('help.dashCard2Desc'), icon: PieChart },
      { title: t('help.dashCard3Title'), desc: t('help.dashCard3Desc'), icon: TrendingUp },
      { title: t('help.dashCard4Title'), desc: t('help.dashCard4Desc'), icon: BarChart3 },
    ],
    [t]
  );

  const printSteps = useMemo(
    () => [
      { label: t('help.printStep1'), icon: CalendarRange },
      { label: t('help.printStep2'), icon: FileText },
      { label: t('help.printStep3'), icon: Printer },
    ],
    [t]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const sectionMatches = useMemo(() => {
    if (!normalizedQuery) {
      return {
        'what-is-kakeibo': true,
        'four-categories': true,
        'fixed-expenses': true,
        'month-end-reflection': true,
        'common-questions': true,
        'getting-started': true,
        'recording-expenses': true,
        'reading-your-dashboard': true,
        printing: true,
        'account-and-settings': true,
      } satisfies Record<HelpSectionId, boolean>;
    }

    const matches = (parts: string[]) =>
      parts.some((part) => part.toLowerCase().includes(normalizedQuery));

    return {
      'what-is-kakeibo': matches([
        t('help.whatTitle'),
        t('help.whatBody'),
        t('help.loopTitle'),
        ...monthlySteps.flatMap((s) => [s.title, s.desc]),
      ]),
      'four-categories': matches([
        t('help.categoriesTitle'),
        t('help.categoriesSubtitle'),
        t('help.categoriesFixedNote'),
        ...KAKEIBO_PILLARS.flatMap((pillar) => [
          t(`pillars.${pillar.key}.label`),
          pillar.jp,
          t(CATEGORY_DESC_KEY[pillar.key]),
        ]),
      ]),
      'fixed-expenses': matches([
        t('help.fixedTitle'),
        t('help.fixedBody'),
        t('help.fixedExampleHint'),
        ...fixedExamples.map((item) => item.label),
      ]),
      'month-end-reflection': matches([
        t('help.reflectionTitle'),
        t('help.reflectionSubtitle'),
        t('help.draftVsSealTitle'),
        t('help.draftLabel'),
        t('help.draftDesc'),
        t('help.sealLabel'),
        t('help.sealDesc'),
        '振り返り済',
        ...reflectionPrompts.flatMap((p) => [p.title, p.desc]),
      ]),
      'common-questions': matches([
        t('help.faqTitle'),
        t('help.faqSubtitle'),
        ...faqItems.flatMap((f) => [f.question, f.answer]),
      ]),
      'getting-started': matches([
        t('help.gettingStartedTitle'),
        t('help.gettingStartedSubtitle'),
        t('help.gettingStartedNote'),
        ...gettingStartedSteps.flatMap((s) => [s.title, s.desc]),
      ]),
      'recording-expenses': matches([
        t('help.recordingTitle'),
        t('help.recordingSubtitle'),
        ...recordingCards.flatMap((c) => [c.title, c.desc]),
      ]),
      'reading-your-dashboard': matches([
        t('help.dashboardGuideTitle'),
        t('help.dashboardGuideSubtitle'),
        ...dashboardCards.flatMap((c) => [c.title, c.desc]),
      ]),
      printing: matches([
        t('help.printingGuideTitle'),
        t('help.printingGuideSubtitle'),
        t('help.printingLead'),
        t('help.printingNote'),
        ...printSteps.map((s) => s.label),
      ]),
      'account-and-settings': matches([
        t('help.accountGuideTitle'),
        t('help.accountGuideSubtitle'),
        t('help.accCard1Title'),
        t('help.accCard1Desc'),
        t('help.accCard2Title'),
        t('help.accCard2Desc'),
      ]),
    } satisfies Record<HelpSectionId, boolean>;
  }, [
    dashboardCards,
    faqItems,
    fixedExamples,
    gettingStartedSteps,
    monthlySteps,
    normalizedQuery,
    printSteps,
    recordingCards,
    reflectionPrompts,
    t,
  ]);

  const visibleSections = TOC_ITEMS.filter((item) => sectionMatches[item.id]);

  useEffect(() => {
    if (visibleSections.length === 0) return;

    const elements = visibleSections
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id as HelpSectionId);
        }
      },
      { rootMargin: '-96px 0px -60% 0px', threshold: 0.1 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [visibleSections]);

  useEffect(() => {
    const nav = horizontalNavRef.current;
    if (!nav) return;
    const activeChip = nav.querySelector<HTMLElement>(`[data-section-id="${activeSection}"]`);
    if (!activeChip) return;
    const targetLeft =
      activeChip.offsetLeft - nav.clientWidth / 2 + activeChip.offsetWidth / 2;
    nav.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [activeSection]);

  const handleJumpToSection = (id: HelpSectionId) => {
    setActiveSection(id);
    const target = document.getElementById(id);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">
      {/* Page Header + Search */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-serif text-2xl font-semibold text-ink tracking-tight">
            {t('help.title')}
          </h1>
          <p className="text-sm text-ink-secondary mt-1 leading-relaxed">
            {t('help.subtitle')}
          </p>
        </div>

        <div className="w-full md:w-72 shrink-0">
          <label htmlFor="help-search-input" className="sr-only">
            {t('help.searchAria')}
          </label>
          <div className="relative flex items-center">
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-ink-secondary pointer-events-none absolute left-3.5"
            />
            <input
              id="help-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('help.searchPlaceholder')}
              aria-label={t('help.searchAria')}
              className="w-full min-h-11 rounded-full bg-surface border border-line-strong pl-10 pr-10 py-2 text-sm text-ink placeholder:text-ink-placeholder outline-none transition-colors focus:border-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text [&::-webkit-search-cancel-button]:hidden"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t('help.clearSearch')}
                className="absolute right-1 min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-ink-secondary hover:text-ink transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Horizontal Section Index */}
      <div className="xl:hidden min-w-0 -mx-5 sm:-mx-6 lg:-mx-8">
        <nav
          ref={horizontalNavRef}
          aria-label={t('help.onThisPage')}
          data-slot="scroll-area"
          data-scroll-active="true"
          className="relative w-full overflow-x-auto overflow-y-hidden overscroll-x-contain touch-pan-x"
        >
          <div className="w-max min-w-full flex flex-nowrap items-center gap-2 px-5 sm:px-6 lg:px-8 py-1.5">
            {TOC_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              const isMatched = sectionMatches[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  data-section-id={item.id}
                  disabled={!isMatched}
                  onClick={() => handleJumpToSection(item.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={cn(
                    'min-h-11 px-3.5 py-2 rounded-full text-sm font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer disabled:opacity-45 disabled:pointer-events-none',
                    isActive
                      ? 'bg-accent-soft text-accent-text border-accent-line'
                      : 'bg-surface text-ink-secondary border-line hover:bg-subtle hover:text-ink'
                  )}
                >
                  {t(item.labelKey)}
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Desktop Two-Column Layout */}
      <div className="flex flex-col xl:flex-row xl:items-start gap-6 xl:gap-8">
        {/* Desktop Sticky Left Index (210px) */}
        <aside className="hidden xl:block xl:w-[210px] xl:shrink-0 xl:sticky xl:top-24">
          <nav
            aria-label={t('help.onThisPage')}
            className="bg-surface border border-line rounded-xl p-3"
          >
            <p className="px-3 pt-1 pb-2 text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              {t('help.onThisPage')}
            </p>

            <ul className="space-y-1">
              {TOC_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                const isMatched = sectionMatches[item.id];
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        if (isMatched) {
                          handleJumpToSection(item.id);
                        }
                      }}
                      aria-current={isActive ? 'location' : undefined}
                      aria-disabled={!isMatched}
                      className={cn(
                        'min-h-11 px-3 py-2.5 rounded-lg text-sm font-medium flex items-center transition-colors',
                        !isMatched && 'opacity-40 pointer-events-none',
                        isActive
                          ? 'bg-accent-soft text-accent-text'
                          : 'text-ink-secondary hover:bg-subtle hover:text-ink'
                      )}
                    >
                      {t(item.labelKey)}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        {/* Right Stacked Content Cards */}
        <div className="flex-1 min-w-0 space-y-5 sm:space-y-6">
          {visibleSections.length === 0 && (
            <section className="paper-sheet border border-line rounded-xl p-6 sm:p-8 paper-shadow text-center space-y-3">
              <h2 className="font-serif text-lg font-semibold text-ink">
                {t('help.noResultsTitle')}
              </h2>
              <p className="text-sm text-ink-secondary max-w-md mx-auto leading-relaxed">
                {t('help.noResultsBody')}
              </p>
              <div className="pt-1">
                <Button
                  type="button"
                  variant="outline"
                  onPress={() => setSearchQuery('')}
                  className="min-h-11"
                >
                  {t('help.clearSearch')}
                </Button>
              </div>
            </section>
          )}

          {/* 01. What is kakeibo? */}
          {sectionMatches['what-is-kakeibo'] && (
            <section
              id="what-is-kakeibo"
              className="paper-sheet border border-line rounded-xl p-5 sm:p-6 paper-shadow space-y-5 scroll-mt-24"
            >
              <HelpSectionHeader num="01" title={t('help.whatTitle')} subtitle={t('help.whatBody')} />

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-ink">{t('help.loopTitle')}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  {monthlySteps.map((step) => (
                    <Link
                      key={step.num}
                      to={step.to}
                      className="group rounded-xl bg-surface border border-line p-4 flex flex-col justify-between gap-2 transition-colors hover:border-line-strong hover:bg-subtle/60 min-h-11"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="[font-family:Georgia,ui-serif,serif] text-lg font-semibold tabular-nums text-accent-text">
                            {step.num}
                          </span>
                          <ArrowRight
                            aria-hidden="true"
                            className="w-4 h-4 text-ink-secondary group-hover:text-ink transition-colors"
                          />
                        </div>
                        <h4 className="text-base font-semibold text-ink">{step.title}</h4>
                        <p className="text-sm text-ink-secondary leading-relaxed">{step.desc}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 02. The four categories */}
          {sectionMatches['four-categories'] && (
            <section
              id="four-categories"
              className="paper-sheet border border-line rounded-xl p-5 sm:p-6 paper-shadow space-y-5 scroll-mt-24"
            >
              <HelpSectionHeader
                num="02"
                title={t('help.categoriesTitle')}
                subtitle={t('help.categoriesSubtitle')}
              />

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {KAKEIBO_PILLARS.map((pillar) => (
                  <div
                    key={pillar.key}
                    className="rounded-xl bg-surface border border-line p-3.5 sm:p-4 space-y-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <PillarStamp category={pillar.key} size="md" />
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-semibold text-ink truncate">
                          {t(`pillars.${pillar.key}.label`)}
                        </h3>
                        {currentLanguage !== 'ja' && (
                          <p className="text-xs text-ink-secondary truncate">{pillar.jp}</p>
                        )}
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                      {t(CATEGORY_DESC_KEY[pillar.key])}
                    </p>
                  </div>
                ))}
              </div>

              <p className="rounded-lg bg-surface-muted border border-line px-4 py-3 text-sm text-ink-secondary leading-relaxed">
                {t('help.categoriesFixedNote')}
              </p>
            </section>
          )}

          {/* 03. Fixed expenses */}
          {sectionMatches['fixed-expenses'] && (
            <section
              id="fixed-expenses"
              className="paper-sheet border border-line rounded-xl p-5 sm:p-6 paper-shadow space-y-4 scroll-mt-24"
            >
              <HelpSectionHeader
                num="03"
                title={t('help.fixedTitle')}
                subtitle={t('help.fixedBody')}
                divided={false}
              />

              <div className="rounded-xl bg-surface-muted border border-line p-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  {t('help.fixedExampleHint')}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {fixedExamples.map(({ label, icon: Icon }) => (
                    <div
                      key={label}
                      className="rounded-lg bg-surface border border-line px-3.5 py-2.5 flex items-center gap-2.5"
                    >
                      <span
                        aria-hidden="true"
                        className="w-7 h-7 rounded-md bg-accent-soft text-accent-text inline-flex items-center justify-center shrink-0"
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-sm font-medium text-ink">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 04. Month-end reflection */}
          {sectionMatches['month-end-reflection'] && (
            <section
              id="month-end-reflection"
              className="paper-sheet border border-line rounded-xl p-5 sm:p-6 paper-shadow space-y-5 scroll-mt-24"
            >
              <HelpSectionHeader
                num="04"
                title={t('help.reflectionTitle')}
                subtitle={t('help.reflectionSubtitle')}
              />

              {/* Ruled Handwriting Lines for the 4 Prompts */}
              <div className="rounded-xl bg-surface border border-line p-4 sm:p-5">
                <ol className="paper-ruled-lines space-y-3">
                  {reflectionPrompts.map((prompt) => (
                    <li key={prompt.num} className="flex items-baseline gap-2.5">
                      <span className="[font-family:Georgia,ui-serif,serif] text-sm font-semibold tabular-nums text-accent-text shrink-0">
                        {prompt.num}
                      </span>
                      <div className="min-w-0">
                        <span className="text-sm font-semibold text-ink">{prompt.title}: </span>
                        <span className="font-hand text-sm text-ink-secondary">{prompt.desc}</span>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Save draft vs. Seal the month with hanko stamp */}
              <div className="rounded-xl bg-surface-muted border border-line p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2.5 min-w-0">
                  <h3 className="text-sm font-semibold text-ink">
                    {t('help.draftVsSealTitle')}
                  </h3>
                  <div className="space-y-1.5 text-sm text-ink-secondary leading-relaxed">
                    <p>
                      <strong className="font-semibold text-ink">{t('help.draftLabel')}:</strong>{' '}
                      {t('help.draftDesc')}
                    </p>
                    <p>
                      <strong className="font-semibold text-ink">{t('help.sealLabel')}:</strong>{' '}
                      {t('help.sealDesc')}
                    </p>
                  </div>
                </div>

                <div className="self-start sm:self-center shrink-0 pt-1 sm:pt-0">
                  <FurikaeriHankoStamp sealed />
                </div>
              </div>
            </section>
          )}

          {/* 05. Common questions */}
          {sectionMatches['common-questions'] && (
            <section
              id="common-questions"
              className="paper-sheet border border-line rounded-xl p-5 sm:p-6 paper-shadow space-y-4 scroll-mt-24"
            >
              <HelpSectionHeader
                num="05"
                title={t('help.faqTitle')}
                subtitle={t('help.faqSubtitle')}
                divided={false}
              />

              <div className="divide-y divide-line border-t border-b border-line">
                {faqItems.map((item) => {
                  const matchedByQuery =
                    normalizedQuery.length > 0 &&
                    (item.question.toLowerCase().includes(normalizedQuery) ||
                      item.answer.toLowerCase().includes(normalizedQuery));
                  const isOpen = matchedByQuery || Boolean(openFaqIds[item.id]);
                  const panelId = `${item.id}-panel`;
                  const buttonId = `${item.id}-button`;

                  return (
                    <div key={item.id}>
                      <h3>
                        <button
                          id={buttonId}
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => toggleFaq(item.id)}
                          className="w-full min-h-11 py-3.5 flex items-center justify-between gap-4 text-left text-sm sm:text-base font-medium text-ink hover:text-accent-text transition-colors cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
                        >
                          <span>{item.question}</span>
                          <ChevronDown
                            aria-hidden="true"
                            className={cn(
                              'w-4 h-4 text-ink-secondary shrink-0 transition-transform duration-150',
                              isOpen && 'rotate-180 text-accent-text'
                            )}
                          />
                        </button>
                      </h3>

                      {isOpen && (
                        <div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId}
                          className="pb-4 pr-6 text-sm text-ink-secondary leading-relaxed"
                        >
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 06. Getting started */}
          {sectionMatches['getting-started'] && (
            <section
              id="getting-started"
              className="paper-sheet border border-line rounded-xl p-5 sm:p-6 paper-shadow space-y-5 scroll-mt-24"
            >
              <HelpSectionHeader
                num="06"
                title={t('help.gettingStartedTitle')}
                subtitle={t('help.gettingStartedSubtitle')}
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                {gettingStartedSteps.map((step) => (
                  <div
                    key={step.num}
                    className="rounded-xl bg-surface border border-line p-4 space-y-1.5"
                  >
                    <span className="[font-family:Georgia,ui-serif,serif] text-lg font-semibold tabular-nums text-accent-text block">
                      {step.num}
                    </span>
                    <h3 className="text-base font-semibold text-ink">{step.title}</h3>
                    <p className="text-sm text-ink-secondary leading-relaxed">{step.desc}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-lg bg-surface-muted border border-line px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-sm text-ink-secondary leading-relaxed">
                  {t('help.gettingStartedNote')}
                </p>
                <Link
                  to="/plan"
                  className="inline-flex items-center gap-1.5 min-h-11 text-sm font-medium text-accent-text hover:underline whitespace-nowrap shrink-0"
                >
                  <span>{t('help.openMonthlyPlan')}</span>
                  <ArrowRight aria-hidden="true" className="w-4 h-4" />
                </Link>
              </div>
            </section>
          )}

          {/* 07. Recording expenses */}
          {sectionMatches['recording-expenses'] && (
            <section
              id="recording-expenses"
              className="paper-sheet border border-line rounded-xl p-5 sm:p-6 paper-shadow space-y-5 scroll-mt-24"
            >
              <HelpSectionHeader
                num="07"
                title={t('help.recordingTitle')}
                subtitle={t('help.recordingSubtitle')}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {recordingCards.map(({ title, desc, icon: Icon }) => (
                  <div
                    key={title}
                    className="rounded-xl bg-surface border border-line p-4 space-y-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="w-7 h-7 rounded-md bg-accent-soft text-accent-text inline-flex items-center justify-center shrink-0"
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <h3 className="text-sm sm:text-base font-semibold text-ink">{title}</h3>
                    </div>
                    <p className="text-sm text-ink-secondary leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <Link
                  to="/expenses"
                  className="inline-flex items-center gap-1.5 min-h-11 text-sm font-medium text-accent-text hover:underline whitespace-nowrap"
                >
                  <span>{t('help.openExpenses')}</span>
                  <ArrowRight aria-hidden="true" className="w-4 h-4" />
                </Link>
              </div>
            </section>
          )}

          {/* 08. Reading your dashboard */}
          {sectionMatches['reading-your-dashboard'] && (
            <section
              id="reading-your-dashboard"
              className="paper-sheet border border-line rounded-xl p-5 sm:p-6 paper-shadow space-y-5 scroll-mt-24"
            >
              <HelpSectionHeader
                num="08"
                title={t('help.dashboardGuideTitle')}
                subtitle={t('help.dashboardGuideSubtitle')}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {dashboardCards.map(({ title, desc, icon: Icon }) => (
                  <div
                    key={title}
                    className="rounded-xl bg-surface border border-line p-4 space-y-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="w-7 h-7 rounded-md bg-accent-soft text-accent-text inline-flex items-center justify-center shrink-0"
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <h3 className="text-sm sm:text-base font-semibold text-ink">{title}</h3>
                    </div>
                    <p className="text-sm text-ink-secondary leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 min-h-11 text-sm font-medium text-accent-text hover:underline whitespace-nowrap"
                >
                  <span>{t('help.openDashboard')}</span>
                  <ArrowRight aria-hidden="true" className="w-4 h-4" />
                </Link>
              </div>
            </section>
          )}

          {/* 09. Printing */}
          {sectionMatches.printing && (
            <section
              id="printing"
              className="paper-sheet border border-line rounded-xl p-5 sm:p-6 paper-shadow space-y-5 scroll-mt-24"
            >
              <HelpSectionHeader
                num="09"
                title={t('help.printingGuideTitle')}
                subtitle={t('help.printingGuideSubtitle')}
              />

              <div className="rounded-xl bg-surface-muted border border-line p-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  {t('help.printingLead')}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {printSteps.map(({ label, icon: Icon }) => (
                    <div
                      key={label}
                      className="rounded-lg bg-surface border border-line px-3.5 py-2.5 flex items-center gap-2.5"
                    >
                      <span
                        aria-hidden="true"
                        className="w-7 h-7 rounded-md bg-accent-soft text-accent-text inline-flex items-center justify-center shrink-0"
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-sm font-medium text-ink">{label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg bg-surface-muted border border-line px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-sm text-ink-secondary leading-relaxed">
                  {t('help.printingNote')}
                </p>
                <Link
                  to="/print"
                  className="inline-flex items-center gap-1.5 min-h-11 text-sm font-medium text-accent-text hover:underline whitespace-nowrap shrink-0"
                >
                  <span>{t('help.openPrint')}</span>
                  <ArrowRight aria-hidden="true" className="w-4 h-4" />
                </Link>
              </div>
            </section>
          )}

          {/* 10. Account and settings */}
          {sectionMatches['account-and-settings'] && (
            <section
              id="account-and-settings"
              className="paper-sheet border border-line rounded-xl p-5 sm:p-6 paper-shadow space-y-5 scroll-mt-24"
            >
              <HelpSectionHeader
                num="10"
                title={t('help.accountGuideTitle')}
                subtitle={t('help.accountGuideSubtitle')}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="rounded-xl bg-surface border border-line p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="w-7 h-7 rounded-md bg-accent-soft text-accent-text inline-flex items-center justify-center shrink-0"
                      >
                        <UserCircle className="w-3.5 h-3.5" />
                      </span>
                      <h3 className="text-sm sm:text-base font-semibold text-ink">
                        {t('help.accCard1Title')}
                      </h3>
                    </div>
                    <p className="text-sm text-ink-secondary leading-relaxed">
                      {t('help.accCard1Desc')}
                    </p>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => openSettingsModal('account')}
                      className="inline-flex items-center gap-1.5 min-h-11 text-sm font-medium text-accent-text hover:underline cursor-pointer"
                    >
                      <span>{t('help.openAccountSettings')}</span>
                      <ArrowRight aria-hidden="true" className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-surface border border-line p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="w-7 h-7 rounded-md bg-accent-soft text-accent-text inline-flex items-center justify-center shrink-0"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                      </span>
                      <h3 className="text-sm sm:text-base font-semibold text-ink">
                        {t('help.accCard2Title')}
                      </h3>
                    </div>
                    <p className="text-sm text-ink-secondary leading-relaxed">
                      {t('help.accCard2Desc')}
                    </p>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => openSettingsModal('preferences')}
                      className="inline-flex items-center gap-1.5 min-h-11 text-sm font-medium text-accent-text hover:underline cursor-pointer"
                    >
                      <span>{t('help.openPreferencesSettings')}</span>
                      <ArrowRight aria-hidden="true" className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
