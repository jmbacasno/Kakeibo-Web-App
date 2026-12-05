import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import PillarStamp from '../components/PillarStamp';
import { useAuth } from '../features/auth/authQueries';
import { useTranslation } from '../services/i18n';

export default function NotFoundPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const primaryTo = isAuthenticated ? '/dashboard' : '/';
  const primaryLabel = isAuthenticated ? t('notFound.backToDashboard') : t('notFound.backToHome');
  const secondaryTo = isAuthenticated ? '/help' : '/signin';
  const secondaryLabel = isAuthenticated ? t('notFound.openHelp') : t('notFound.signIn');

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink font-sans pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      {/* Top Header matching LandingPage */}
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur-sm">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link
            to="/"
            className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-ink whitespace-nowrap shrink-0"
          >
            家計簿 <span className="text-[#c94a3f] dark:text-[#e07a6e]">Kakeibo</span>
          </Link>

          <Link
            to={primaryTo}
            className="inline-flex items-center justify-center px-3.5 sm:px-4 py-2 text-xs font-medium rounded-lg bg-accent hover:bg-accent-hover text-white transition-colors whitespace-nowrap shrink-0"
          >
            {isAuthenticated ? t('landing.dashboard') : t('landing.getStarted')}
          </Link>
        </div>
      </header>

      {/* Centered Stationery Paper Sheet */}
      <main className="flex-1 flex items-center justify-center px-5 py-12 sm:px-6">
        <section className="paper-sheet paper-shadow border border-line rounded-xl p-6 sm:p-8 w-full max-w-lg space-y-5">
          <div className="border-b border-line pb-4 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="[font-family:Georgia,ui-serif,serif] text-4xl sm:text-5xl font-semibold tabular-nums text-accent-text leading-none">
                404
              </p>
              <p className="text-xs font-medium text-ink-muted">{t('notFound.eyebrow')}</p>
            </div>

            <PillarStamp category="UNEXPECTED" size="md" />
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-xl sm:text-2xl font-semibold text-ink text-balance">
              {t('notFound.title')}
            </h1>
            <p className="text-sm text-ink-secondary leading-relaxed">
              {t('notFound.description')}
            </p>
          </div>

          <div className="rounded-xl bg-surface border border-line p-4">
            <p className="paper-ruled-lines font-hand text-sm text-ink-secondary leading-relaxed">
              {t('notFound.ledgerNote')}
            </p>
          </div>

          <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-3">
            <Link
              to={primaryTo}
              className="min-h-11 px-4 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <span>{primaryLabel}</span>
              <ArrowRight aria-hidden="true" className="w-4 h-4" />
            </Link>

            <Link
              to={secondaryTo}
              className="min-h-11 px-4 py-2.5 rounded-lg bg-surface border border-line hover:bg-subtle text-ink text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <span>{secondaryLabel}</span>
            </Link>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="min-h-11 px-2 py-2 sm:ml-auto text-sm font-medium text-ink-secondary hover:text-ink transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft aria-hidden="true" className="w-4 h-4" />
              <span>{t('notFound.goBack')}</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
