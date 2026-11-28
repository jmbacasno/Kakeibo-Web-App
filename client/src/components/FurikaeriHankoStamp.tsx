import { useTranslation } from '../services/i18n';

interface FurikaeriHankoStampProps {
  sealed: boolean;
}

export default function FurikaeriHankoStamp({ sealed }: FurikaeriHankoStampProps) {
  const { t } = useTranslation();

  if (sealed) {
    return (
      <div
        role="img"
        aria-label={t('reflections.hankoSealedLabel')}
        className="relative inline-flex items-center justify-center px-3 py-1 rounded-md border-2 border-[#c94a3f]/90 dark:border-[#e07a6e]/90 bg-[#c94a3f]/[0.05] dark:bg-[#e07a6e]/[0.08] text-[#c94a3f] dark:text-[#e07a6e] -rotate-3 select-none shrink-0"
      >
        <span
          aria-hidden="true"
          className="absolute inset-[2px] rounded-[4px] border border-[#c94a3f]/40 dark:border-[#e07a6e]/40"
        />
        <span className="font-serif text-xs font-bold tracking-[0.14em] pl-[0.14em] leading-none">
          振り返り済
        </span>
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={t('reflections.hankoDraftLabel')}
      className="relative inline-flex items-center justify-center px-3 py-[5px] rounded-md border border-dashed border-line-strong/80 text-ink-muted/35 -rotate-3 select-none shrink-0"
    >
      <span className="font-serif text-xs font-semibold tracking-[0.14em] pl-[0.14em] leading-none">
        振り返り済
      </span>
    </div>
  );
}
