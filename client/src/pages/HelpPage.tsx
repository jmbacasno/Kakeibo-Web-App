import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, Copy, Mail, X } from 'lucide-react';
import FurikaeriHankoStamp from '../components/FurikaeriHankoStamp';
import PillarStamp from '../components/PillarStamp';
import { useToast } from '../components/ToastProvider';
import {
  Button,
  buttonVariants,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogModal,
  DialogOverlay,
  DialogTitle,
} from '../components/ui/common';
import { useTranslation } from '../services/i18n';
import type { KakeiboCategory } from '../types/models';
import { KAKEIBO_PILLARS } from '../utils/formatters';
import { cn } from '../utils/cn';

const SUPPORT_EMAIL = 'support@kakeibo.app';

type HelpSectionId =
  | 'what-is-kakeibo'
  | 'four-categories'
  | 'how-a-month-works'
  | 'common-questions'
  | 'still-stuck';

const CATEGORY_DESC_KEY: Record<KakeiboCategory, string> = {
  NEEDS: 'help.needsDesc',
  WANTS: 'help.wantsDesc',
  CULTURE: 'help.cultureDesc',
  UNEXPECTED: 'help.unexpectedDesc',
};

export default function HelpPage() {
  const { t, currentLanguage } = useTranslation();
  const toast = useToast();
  const [activeSection, setActiveSection] = useState<HelpSectionId>('what-is-kakeibo');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [supportOpen, setSupportOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const navSections = useMemo(
    () =>
      [
        { id: 'what-is-kakeibo', label: t('help.whatTitle') },
        { id: 'four-categories', label: t('help.categoriesTitle') },
        { id: 'how-a-month-works', label: t('help.howTitle') },
        { id: 'common-questions', label: t('help.faqTitle') },
        { id: 'still-stuck', label: t('help.stuckTitle') },
      ] as const satisfies ReadonlyArray<{ id: HelpSectionId; label: string }>,
    [t]
  );

  const monthSteps = useMemo(
    () => [
      {
        num: '01',
        title: t('help.stepPlanTitle'),
        desc: t('help.stepPlanDesc'),
        to: '/plan',
        isReflect: false,
      },
      {
        num: '02',
        title: t('help.stepRecordTitle'),
        desc: t('help.stepRecordDesc'),
        to: '/expenses',
        isReflect: false,
      },
      {
        num: '03',
        title: t('help.stepReflectTitle'),
        desc: t('help.stepReflectDesc'),
        to: '/reflections',
        isReflect: true,
      },
    ],
    [t]
  );

  const faqItems = useMemo(
    () => [
      { question: t('help.faq1Q'), answer: t('help.faq1A') },
      { question: t('help.faq2Q'), answer: t('help.faq2A') },
      { question: t('help.faq3Q'), answer: t('help.faq3A') },
      { question: t('help.faq4Q'), answer: t('help.faq4A') },
    ],
    [t]
  );

  useEffect(() => {
    const elements = navSections
      .map((section) => document.getElementById(section.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id as HelpSectionId);
        }
      },
      {
        rootMargin: '-18% 0px -65% 0px',
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));

    const handleScrollBottom = () => {
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24
      ) {
        setActiveSection('still-stuck');
      }
    };

    window.addEventListener('scroll', handleScrollBottom, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScrollBottom);
    };
  }, [navSections]);

  const scrollToSection = (id: HelpSectionId) => {
    setActiveSection(id);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopySupportEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
      toast.success(t('help.copiedEmail', { email: SUPPORT_EMAIL }));
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts; user can still use mailto link
    }
  };

  return (
    <div className="w-full space-y-6 lg:space-y-0">

      {/* Mobile & Tablet Horizontal Section Nav */}
      <nav
        aria-label={t('help.onThisPage')}
        className="lg:hidden flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
      >
        {navSections.map((section) => {
          const isActive = activeSection === section.id;
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => scrollToSection(section.id)}
              aria-current={isActive ? 'location' : undefined}
              className={cn(
                'shrink-0 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                isActive
                  ? 'bg-accent-soft border-accent-text/20 text-accent-text font-semibold'
                  : 'bg-surface border-line text-ink-secondary hover:bg-subtle hover:text-ink'
              )}
            >
              {section.label}
            </button>
          );
        })}
      </nav>

      <div className="lg:flex lg:items-start lg:gap-8">
        {/* Desktop Sticky Side Nav Bar */}
        <aside className="hidden lg:block w-56 xl:w-60 shrink-0 sticky top-24">
          <div className="paper-sheet border border-line rounded-xl p-3 paper-shadow">
            <p className="px-3 pb-2 text-xs font-medium text-ink-muted">
              {t('help.onThisPage')}
            </p>
            <nav aria-label={t('help.onThisPage')} className="space-y-1">
              {navSections.map((section) => {
                const isActive = activeSection === section.id;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => scrollToSection(section.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={cn(
                      'w-full px-3 py-2 rounded-lg text-left text-sm transition-colors cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text',
                      isActive
                        ? 'bg-accent-soft text-accent-text font-semibold'
                        : 'text-ink-secondary font-medium hover:bg-subtle hover:text-ink'
                    )}
                  >
                    {section.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Guide Content */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* What is kakeibo? */}
          <section
            id="what-is-kakeibo"
            className="scroll-mt-24 paper-sheet border border-line rounded-xl p-5 sm:p-6 paper-shadow space-y-2.5"
          >
            <h2 className="font-serif text-xl font-semibold text-ink">
              {t('help.whatTitle')}
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              {t('help.whatBody')}
            </p>
          </section>

          {/* The four categories */}
          <section
            id="four-categories"
            className="scroll-mt-24 paper-sheet border border-line rounded-xl p-5 sm:p-6 paper-shadow space-y-4"
          >
            <div className="space-y-1.5">
              <h2 className="font-serif text-xl font-semibold text-ink">
                {t('help.categoriesTitle')}
              </h2>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {t('help.categoriesSubtitle')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {KAKEIBO_PILLARS.map((pillar) => (
                <div
                  key={pillar.key}
                  className="rounded-xl bg-surface border border-line p-4 flex items-start gap-3"
                >
                  <PillarStamp category={pillar.key} size="md" />
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-baseline gap-1.5">
                      <h3 className="text-sm sm:text-base font-semibold text-ink">
                        {t(`pillars.${pillar.key}.label`)}
                      </h3>
                      {currentLanguage !== 'ja' && (
                        <span className="text-xs text-ink-muted">{pillar.jp}</span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                      {t(CATEGORY_DESC_KEY[pillar.key])}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* How a month works */}
          <section
            id="how-a-month-works"
            className="scroll-mt-24 paper-sheet border border-line rounded-xl p-5 sm:p-6 paper-shadow space-y-4"
          >
            <h2 className="font-serif text-xl font-semibold text-ink">
              {t('help.howTitle')}
            </h2>

            <div className="divide-y divide-line border-t border-line">
              {monthSteps.map((step) => (
                <div
                  key={step.num}
                  className="py-4 first:pt-4 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      aria-hidden="true"
                      className="[font-family:Georgia,ui-serif,serif] text-base font-semibold tabular-nums text-accent-text shrink-0 pt-0.5"
                    >
                      {step.num}
                    </span>
                    <div className="min-w-0 space-y-1">
                      <Link
                        to={step.to}
                        className="inline-flex items-center gap-1.5 text-sm sm:text-base font-semibold text-ink hover:text-accent-text transition-colors"
                      >
                        <span>{step.title}</span>
                        <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
                      </Link>
                      <p className="text-sm text-ink-secondary leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>

                  {step.isReflect && (
                    <div className="flex items-center gap-2 shrink-0 pl-7 sm:pl-0">
                      <span className="sr-only">{t('help.stampLabel')}: 振り返り済</span>
                      <FurikaeriHankoStamp sealed />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Common questions (Accordion) */}
          <section
            id="common-questions"
            className="scroll-mt-24 paper-sheet border border-line rounded-xl p-5 sm:p-6 paper-shadow space-y-4"
          >
            <h2 className="font-serif text-xl font-semibold text-ink">
              {t('help.faqTitle')}
            </h2>

            <div className="divide-y divide-line border-t border-line">
              {faqItems.map((item, index) => {
                const isOpen = openFaqIndex === index;
                const triggerId = `help-faq-trigger-${index}`;
                const panelId = `help-faq-panel-${index}`;
                return (
                  <div key={item.question}>
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaqIndex((prev) => (prev === index ? null : index))}
                      className="w-full min-h-11 py-3.5 flex items-center justify-between gap-4 text-left text-sm sm:text-base font-medium text-ink hover:text-accent-text transition-colors cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={cn(
                          'w-4 h-4 shrink-0 text-ink-muted transition-transform duration-200',
                          isOpen && 'rotate-180 text-accent-text'
                        )}
                      />
                    </button>
                    {isOpen && (
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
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

          {/* Still stuck? */}
          <section
            id="still-stuck"
            className="scroll-mt-24 paper-sheet border border-line rounded-xl p-5 sm:p-6 paper-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <h2 className="font-serif text-lg font-semibold text-ink">
                {t('help.stuckTitle')}
              </h2>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {t('help.stuckBody')}
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              onPress={() => setSupportOpen(true)}
              className="shrink-0 self-start sm:self-center"
            >
              {t('help.contactSupport')}
            </Button>
          </section>
        </div>
      </div>

      <DialogOverlay isOpen={supportOpen} onOpenChange={setSupportOpen} isDismissable>
        <DialogModal className="max-w-md paper-sheet border border-line rounded-xl">
          <DialogContent>
            <DialogHeader className="items-center px-6 py-4 border-b border-dashed border-line-strong">
              <DialogTitle className="font-serif text-base font-semibold text-ink">
                {t('help.supportDialogTitle')}
              </DialogTitle>
              <Button
                variant="ghost"
                size="iconSm"
                onPress={() => setSupportOpen(false)}
                aria-label={t('common.closeDialog')}
                className="text-ink-muted hover:text-ink shrink-0"
              >
                <X className="w-4 h-4" />
              </Button>
            </DialogHeader>
            <DialogBody className="px-6 py-5 space-y-4">
              <p className="text-sm text-ink-secondary leading-relaxed">
                {t('help.supportDialogBody', { email: SUPPORT_EMAIL })}
              </p>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onPress={handleCopySupportEmail}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{t('help.copyEmail')}</span>
                </Button>
                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=Kakeibo%20Support`}
                  className={buttonVariants({ variant: 'default' })}
                >
                  <Mail className="w-4 h-4" />
                  <span>{t('help.openEmailApp')}</span>
                </a>
              </div>
            </DialogBody>
          </DialogContent>
        </DialogModal>
      </DialogOverlay>
    </div>
  );
}
