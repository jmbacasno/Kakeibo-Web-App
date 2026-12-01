import { useEffect, useMemo, useState } from 'react';
import { resolveTheme, usePreferencesStore } from '../../../stores/preferencesStore';
import { CategoryBreakdownEntry, KakeiboCategory } from '../../../types/models';

const PILLAR_CSS_VARS: Record<KakeiboCategory, string> = {
  NEEDS: '--pillar-needs',
  WANTS: '--pillar-wants',
  CULTURE: '--pillar-culture',
  UNEXPECTED: '--pillar-unexpected',
};

const LIGHT_PILLAR_FALLBACK: Record<KakeiboCategory, string> = {
  NEEDS: '#3D5A80',
  WANTS: '#9A3F32',
  CULTURE: '#3F6B5A',
  UNEXPECTED: '#B8892F',
};

const DARK_PILLAR_FALLBACK: Record<KakeiboCategory, string> = {
  NEEDS: '#8FB0DA',
  WANTS: '#E09185',
  CULTURE: '#84BEAA',
  UNEXPECTED: '#DFBA72',
};

export interface ChartPalette {
  isDark: boolean;
  surface: string;
  ink: string;
  inkSecondary: string;
  inkMuted: string;
  border: string;
  borderStrong: string;
  accent: string;
  danger: string;
  success: string;
  tooltipBg: string;
  tooltipBorder: string;
  heatmapZero: string;
  heatmapRamp: [string, string, string, string];
  pillars: Record<KakeiboCategory, string>;
}

const LIGHT_BASE_PALETTE: Omit<ChartPalette, 'pillars'> = {
  isDark: false,
  surface: '#fffef9',
  ink: '#252422',
  inkSecondary: '#66615b',
  inkMuted: '#9a9a9a',
  border: '#E3E1DB',
  borderStrong: '#D1CEC6',
  accent: '#403d39',
  danger: '#ef8157',
  success: '#6bd098',
  tooltipBg: '#FFFFFF',
  tooltipBorder: '#D1CEC6',
  heatmapZero: '#EDEDEA',
  heatmapRamp: ['#DFDDD6', '#B3AFA7', '#78736C', '#403d39'],
};

const DARK_BASE_PALETTE: Omit<ChartPalette, 'pillars'> = {
  isDark: true,
  surface: '#1E1D1A',
  ink: '#F4F3EF',
  inkSecondary: '#C6C1B8',
  inkMuted: '#969087',
  border: '#302D28',
  borderStrong: '#423E38',
  accent: '#C7BDB0',
  danger: '#ef8157',
  success: '#6bd098',
  tooltipBg: '#262420',
  tooltipBorder: '#423E38',
  heatmapZero: '#262420',
  heatmapRamp: ['#36322B', '#544E43', '#7D7466', '#B8ADA0'],
};

function readCssPillarColors(isDark: boolean): Record<KakeiboCategory, string> {
  const fallback = isDark ? DARK_PILLAR_FALLBACK : LIGHT_PILLAR_FALLBACK;
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return fallback;
  }
  const styles = getComputedStyle(document.documentElement);
  return {
    NEEDS: styles.getPropertyValue(PILLAR_CSS_VARS.NEEDS).trim() || fallback.NEEDS,
    WANTS: styles.getPropertyValue(PILLAR_CSS_VARS.WANTS).trim() || fallback.WANTS,
    CULTURE: styles.getPropertyValue(PILLAR_CSS_VARS.CULTURE).trim() || fallback.CULTURE,
    UNEXPECTED: styles.getPropertyValue(PILLAR_CSS_VARS.UNEXPECTED).trim() || fallback.UNEXPECTED,
  };
}

export function useChartPalette(): ChartPalette {
  const mode = usePreferencesStore((state) => state.themeMode);
  const [systemDark, setSystemDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });
  const [domThemeRevision, setDomThemeRevision] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') {
      return;
    }
    const observer = new MutationObserver(() => {
      setDomThemeRevision((rev) => rev + 1);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  const resolved = mode === 'system' ? (systemDark ? 'dark' : 'light') : resolveTheme(mode);
  const isDark = resolved === 'dark';

  return useMemo(() => {
    void domThemeRevision;
    const base = isDark ? DARK_BASE_PALETTE : LIGHT_BASE_PALETTE;
    return {
      ...base,
      pillars: readCssPillarColors(isDark),
    };
  }, [domThemeRevision, isDark]);
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function buildTooltipBase(palette: ChartPalette) {
  return {
    confine: true,
    backgroundColor: palette.tooltipBg,
    borderColor: palette.tooltipBorder,
    borderWidth: 1,
    padding: [10, 12],
    textStyle: {
      color: palette.ink,
      fontSize: 12,
      fontFamily: '"Zen Maru Gothic", -apple-system, BlinkMacSystemFont, sans-serif',
    },
    extraCssText:
      'border-radius: 8px; box-shadow: 0 8px 24px rgba(37, 36, 34, 0.12);',
  };
}

export interface NormalizedCategoryBreakdownItem {
  category: KakeiboCategory;
  categoryName: string;
  allocatedAmount: number;
  actualSpent: number;
  remainingBudget: number;
  utilizationPercent: number;
  hasZeroAllocation: boolean;
}

export function normalizeCategoryBreakdown(
  entries: CategoryBreakdownEntry[],
  t: (key: string, vars?: Record<string, string | number>) => string
): NormalizedCategoryBreakdownItem[] {
  return entries.map((entry) => ({
    category: entry.category,
    categoryName: t(`pillars.${entry.category}.label`),
    allocatedAmount: entry.budgetAllocated,
    actualSpent: entry.spentAmount,
    remainingBudget: entry.remainingAmount,
    utilizationPercent: entry.spentRatio * 100,
    hasZeroAllocation: entry.budgetAllocated <= 0,
  }));
}

export const CHART_CARD_CLASS =
  'paper-sheet paper-shadow border border-line rounded-sm p-6 h-full flex flex-col justify-between';
