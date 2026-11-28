import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import FurikaeriHankoStamp from '../../../components/FurikaeriHankoStamp';
import LanguageSwitcher from '../../settings/components/LanguageSwitcher';
import { useTranslation } from '../../../services/i18n';

interface AuthLayoutProps {
  mode: 'signin' | 'signup';
  children: ReactNode;
}

function BrandLogo() {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5 text-ink rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-text whitespace-nowrap shrink-0"
    >
      <BookOpen className="w-5 h-5 text-[#c94a3f] dark:text-[#e07a6e] shrink-0" aria-hidden="true" />
      <span className="font-serif text-xl font-semibold tracking-tight">
        家計簿 <span className="text-[#c94a3f] dark:text-[#e07a6e]">Kakeibo</span>
      </span>
    </Link>
  );
}

export default function AuthLayout({ mode, children }: AuthLayoutProps) {
  const { t } = useTranslation();

  const benefits = [
    t('auth.brandBenefit1'),
    t('auth.brandBenefit2'),
    t('auth.brandBenefit3'),
  ];

  return (
    <div className="min-h-screen bg-canvas text-ink grid grid-cols-1 min-[860px]:grid-cols-2">
      {/* Desktop Left Brand Panel (hidden below 860px) */}
      <aside className="hidden min-[860px]:flex flex-col justify-between p-10 lg:p-14 bg-surface border-r border-line">
        <div>
          <BrandLogo />
        </div>

        <div className="max-w-md space-y-6 my-auto py-12">
          <h1 className="font-serif text-3xl lg:text-4xl font-semibold text-ink leading-tight text-balance">
            {t('auth.brandHeadline')}
          </h1>

          <ul className="space-y-3.5 text-sm text-ink-secondary">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-accent-culture shrink-0"
                />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-6 border-t border-line flex items-center">
          <FurikaeriHankoStamp sealed />
        </div>
      </aside>

      {/* Right Form Column */}
      <main className="flex flex-col justify-center px-5 py-8 sm:px-8 min-[860px]:py-12">
        <div className="w-full max-w-[400px] mx-auto">
          <div className="min-[860px]:hidden mb-5">
            <BrandLogo />
          </div>

          <div className="mb-5 flex items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink transition-colors rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t('auth.backToHome')}</span>
            </Link>

            <LanguageSwitcher />
          </div>

          <nav
            aria-label={t('auth.modeAriaLabel')}
            className="grid grid-cols-2 gap-1 p-1 mb-7 bg-subtle border border-line rounded-full"
          >
            <Link
              to="/signin"
              aria-current={mode === 'signin' ? 'page' : undefined}
              className={`px-4 py-2 text-center text-xs sm:text-sm font-medium rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-accent-text whitespace-nowrap ${
                mode === 'signin'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {t('auth.signIn')}
            </Link>
            <Link
              to="/signup"
              aria-current={mode === 'signup' ? 'page' : undefined}
              className={`px-4 py-2 text-center text-xs sm:text-sm font-medium rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-accent-text whitespace-nowrap ${
                mode === 'signup'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {t('auth.createAccount')}
            </Link>
          </nav>

          {children}
        </div>
      </main>
    </div>
  );
}
