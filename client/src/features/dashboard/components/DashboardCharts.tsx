import { useEffect, useMemo, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { useAppSelector } from '../../../app/hooks';
import { useTranslation } from '../../../services/i18n';
import { resolveTheme } from '../../theme/themeSlice';
import {
  CategoryBreakdownEntry,
  DailySpendingItem,
  FirstDayOfWeek,
  KakeiboCategory,
  SupportedLanguage,
  WeeklySpendingItem,
} from '../../../types/models';
import {
  formatCurrency,
  formatDateDisplay,
  getOrderedWeekdays,
  KAKEIBO_PILLARS,
} from '../../../utils/formatters';
import { PILLAR_APPEARANCE } from '../../expenses/pillarAppearance';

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

interface ChartPalette {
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

function useChartPalette(): ChartPalette {
  const mode = useAppSelector((state) => state.theme.mode);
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

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildTooltipBase(palette: ChartPalette) {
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

interface NormalizedCategoryBreakdownItem {
  category: KakeiboCategory;
  categoryName: string;
  allocatedAmount: number;
  actualSpent: number;
  remainingBudget: number;
  utilizationPercent: number;
  hasZeroAllocation: boolean;
}

function normalizeCategoryBreakdown(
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

const CHART_CARD_CLASS =
  'paper-sheet paper-shadow border border-line rounded-sm p-6 h-full flex flex-col justify-between';

export function BudgetVsActualGroupedChart({
  categoryBreakdown,
}: {
  categoryBreakdown: CategoryBreakdownEntry[];
}) {
  const { t } = useTranslation();
  const items = useMemo(
    () => normalizeCategoryBreakdown(categoryBreakdown, t),
    [categoryBreakdown, t]
  );

  return (
    <div className={CHART_CARD_CLASS}>
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-ink">{t('charts.budgetVsActual')}</h2>
        <p className="text-xs text-ink-muted mt-0.5">{t('charts.budgetVsActualSubtitle')}</p>
      </div>

      <div className="space-y-5 my-auto py-1">
        {items.map((item) => {
          const appearance = PILLAR_APPEARANCE[item.category];
          const fillPercent =
            item.allocatedAmount > 0
              ? Math.min(100, Math.max(0, (item.actualSpent / item.allocatedAmount) * 100))
              : item.actualSpent > 0
              ? 100
              : 0;
          const utilText = item.hasZeroAllocation
            ? item.actualSpent > 0
              ? t('charts.noBudget')
              : '0%'
            : t('charts.percentUsed', { percent: item.utilizationPercent.toFixed(0) });
          const statusText =
            item.remainingBudget < 0
              ? t('charts.overBudgetAmount', {
                  amount: formatCurrency(Math.abs(item.remainingBudget)),
                })
              : t('charts.remainingAmount', {
                  amount: formatCurrency(item.remainingBudget),
                });

          return (
            <div
              key={item.category}
              title={`${item.categoryName}: ${utilText} · ${statusText}`}
            >
              <div className="flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${appearance.dotClass}`}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-ink truncate">{item.categoryName}</span>
                </div>

                <span className="font-mono tabular-nums text-xs sm:text-sm text-ink whitespace-nowrap shrink-0">
                  {formatCurrency(item.actualSpent)}{' '}
                  <span className="text-ink-muted">/</span>{' '}
                  {formatCurrency(item.allocatedAmount)}
                </span>
              </div>

              <div
                role="progressbar"
                aria-label={item.categoryName}
                aria-valuenow={Math.round(fillPercent)}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-2 h-2 w-full rounded-full bg-subtle overflow-hidden"
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${appearance.dotClass}`}
                  style={{ width: `${fillPercent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SpendingShareDonutChart({
  categoryBreakdown,
  totalVariableExpenses,
}: {
  categoryBreakdown: CategoryBreakdownEntry[];
  totalVariableExpenses: number;
}) {
  const { t } = useTranslation();
  const palette = useChartPalette();
  const items = useMemo(
    () => normalizeCategoryBreakdown(categoryBreakdown, t),
    [categoryBreakdown, t]
  );
  const spentItems = useMemo(() => items.filter((c) => c.actualSpent > 0), [items]);
  const total = totalVariableExpenses > 0 ? totalVariableExpenses : 0;

  const option = useMemo<EChartsOption>(() => {
    const tooltipBase = buildTooltipBase(palette);

    return {
      animationDuration: 350,
      tooltip: {
        ...tooltipBase,
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as {
            name?: string;
            value?: number;
            color?: string;
          };
          const spent = Number(p.value || 0);
          const pct = total > 0 ? ((spent / total) * 100).toFixed(1) : '0.0';
          return `
            <div style="min-width:155px;">
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
                <span style="width:8px;height:8px;border-radius:2px;background:${p.color || palette.pillars.NEEDS};display:inline-block;"></span>
                <span style="font-weight:600;color:${palette.ink};">${escapeHtml(p.name || '')}</span>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;font-family:'Nunito','Zen Maru Gothic',sans-serif;font-variant-numeric:tabular-nums;">
                <span style="color:${palette.inkMuted};font-size:11px;">${escapeHtml(t('charts.sharePercent', { percent: pct }))}</span>
                <span style="font-weight:600;color:${palette.ink};">${escapeHtml(formatCurrency(spent))}</span>
              </div>
            </div>
          `;
        },
      },
      graphic: [
        {
          type: 'text',
          left: 'center',
          top: '40%',
          silent: true,
          style: {
            text: t('charts.totalSpent'),
            textAlign: 'center',
            fill: palette.inkMuted,
            fontSize: 11,
            fontWeight: 500,
            fontFamily: '"Zen Maru Gothic", -apple-system, sans-serif',
          },
        },
        {
          type: 'text',
          left: 'center',
          top: '51%',
          silent: true,
          style: {
            text: formatCurrency(total),
            textAlign: 'center',
            fill: palette.ink,
            fontSize: 14,
            fontWeight: 600,
            fontFamily: '"Nunito", "Zen Maru Gothic", sans-serif',
          },
        },
      ],
      series: [
        {
          name: t('charts.spendingShare'),
          type: 'pie',
          radius: ['58%', '92%'],
          center: ['50%', '50%'],
          padAngle: spentItems.length > 1 ? 4 : 0,
          avoidLabelOverlap: false,
          label: { show: false },
          labelLine: { show: false },
          itemStyle: {
            borderRadius: 7,
          },
          emphasis: {
            scale: true,
            scaleSize: 4,
          },
          data: spentItems.map((s) => ({
            name: s.categoryName,
            value: s.actualSpent,
            itemStyle: { color: palette.pillars[s.category] },
          })),
        },
      ],
    };
  }, [palette, spentItems, t, total]);

  return (
    <div className={CHART_CARD_CLASS}>
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-ink">{t('charts.spendingShare')}</h2>
        <p className="text-xs text-ink-muted mt-0.5">{t('charts.spendingShareSubtitle')}</p>
      </div>

      {spentItems.length === 0 ? (
        <div className="py-12 text-center text-xs text-ink-muted">
          {t('charts.noVariableSpending')}
        </div>
      ) : (
        <div className="flex items-center justify-center my-auto">
          <div className="w-[220px] shrink-0">
            <ReactECharts
              option={option}
              notMerge={true}
              style={{ height: 220, width: 220 }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function CumulativeSpendingLineChart({
  dailySpending,
}: {
  dailySpending: DailySpendingItem[];
}) {
  const { t } = useTranslation();
  const palette = useChartPalette();
  const daysCount = dailySpending.length;

  const option = useMemo<EChartsOption>(() => {
    const tooltipBase = buildTooltipBase(palette);
    const totalSpend = dailySpending[daysCount - 1]?.cumulativeAmount ?? 0;
    const dailySteadyStep = daysCount > 0 ? totalSpend / daysCount : 0;
    const steadyPaceData = dailySpending.map((_, idx) => dailySteadyStep * (idx + 1));
    const cumulativeData = dailySpending.map((d) => d.cumulativeAmount);
    const maxY = Math.max(totalSpend, 10) * 1.12;

    return {
      animationDuration: 350,
      tooltip: {
        ...tooltipBase,
        trigger: 'axis',
        axisPointer: {
          type: 'line',
          lineStyle: {
            color: palette.borderStrong,
            type: 'dashed',
          },
        },
        formatter: (params: unknown) => {
          const list = Array.isArray(params) ? params : [params];
          const first = list[0] as { dataIndex?: number } | undefined;
          const idx = first?.dataIndex ?? -1;
          const point = dailySpending[idx];
          if (!point) return '';

          const steadyVal = steadyPaceData[idx] ?? 0;
          const diff = steadyVal - point.cumulativeAmount;

          return `
            <div style="min-width:190px;">
              <div style="font-weight:600;color:${palette.ink};margin-bottom:6px;">
                ${escapeHtml(formatDateDisplay(point.date))}
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;margin-bottom:3px;">
                <span style="color:${palette.inkSecondary};">${escapeHtml(t('charts.daySpending'))}</span>
                <span style="font-family:'Nunito','Zen Maru Gothic',sans-serif;font-variant-numeric:tabular-nums;font-weight:500;">${escapeHtml(
                  formatCurrency(point.totalAmount)
                )}</span>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;margin-bottom:3px;">
                <span style="display:inline-flex;align-items:center;gap:6px;color:${palette.inkSecondary};">
                  <span style="width:8px;height:8px;border-radius:999px;background:${palette.accent};display:inline-block;"></span>
                  ${escapeHtml(t('charts.cumulative'))}
                </span>
                <span style="font-family:'Nunito','Zen Maru Gothic',sans-serif;font-variant-numeric:tabular-nums;font-weight:600;">${escapeHtml(
                  formatCurrency(point.cumulativeAmount)
                )}</span>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;">
                <span style="display:inline-flex;align-items:center;gap:6px;color:${palette.inkMuted};">
                  <span style="width:8px;border-top:2px dashed ${palette.inkMuted};display:inline-block;"></span>
                  ${escapeHtml(t('charts.steadyPace'))}
                </span>
                <span style="font-family:'Nunito','Zen Maru Gothic',sans-serif;font-variant-numeric:tabular-nums;font-weight:500;color:${palette.inkMuted};">${escapeHtml(
                  formatCurrency(steadyVal)
                )}</span>
              </div>
              <div style="padding-top:6px;margin-top:6px;border-top:1px solid ${palette.border};font-family:'Nunito','Zen Maru Gothic',sans-serif;font-variant-numeric:tabular-nums;font-size:11px;font-weight:600;color:${
                diff < 0 ? palette.danger : palette.success
              };">
                ${escapeHtml(
                  diff < 0
                    ? t('charts.aboveSteadyPace', { amount: formatCurrency(Math.abs(diff)) })
                    : t('charts.belowSteadyPace', { amount: formatCurrency(diff) })
                )}
              </div>
            </div>
          `;
        },
      },
      grid: {
        top: 10,
        right: 8,
        bottom: 10,
        left: 8,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        show: false,
        data: dailySpending.map((d) => String(d.day)),
      },
      yAxis: {
        type: 'value',
        show: false,
        min: 0,
        max: maxY,
      },
      series: [
        {
          name: t('charts.cumulativeSpending'),
          type: 'line',
          smooth: false,
          showSymbol: false,
          symbol: 'circle',
          symbolSize: 6,
          lineStyle: {
            width: 2.25,
            color: palette.accent,
          },
          itemStyle: {
            color: palette.accent,
            borderColor: palette.surface,
            borderWidth: 2,
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: `${palette.accent}38` },
                { offset: 1, color: `${palette.accent}03` },
              ],
            },
          },
          data: cumulativeData,
        },
        {
          name: t('charts.steadyPace'),
          type: 'line',
          showSymbol: false,
          symbol: 'none',
          lineStyle: {
            width: 1.5,
            type: 'dashed',
            color: palette.inkMuted,
          },
          data: steadyPaceData,
        },
      ],
    };
  }, [dailySpending, daysCount, palette, t]);

  return (
    <div className={CHART_CARD_CLASS}>
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-ink">{t('charts.spendingPace')}</h2>
        <p className="text-xs text-ink-muted mt-0.5">{t('charts.spendingPaceSubtitle')}</p>
      </div>

      {daysCount === 0 ? (
        <div className="py-12 text-center text-xs text-ink-muted">{t('charts.noDailyData')}</div>
      ) : (
        <div className="w-full">
          <ReactECharts
            option={option}
            notMerge={true}
            style={{ height: 215, width: '100%' }}
          />
        </div>
      )}
    </div>
  );
}

export function CalendarHeatmapChart({
  dailySpending,
  month,
  year,
  firstDayOfWeek,
  language,
}: {
  dailySpending: DailySpendingItem[];
  month: number;
  year: number;
  firstDayOfWeek: FirstDayOfWeek;
  language: SupportedLanguage;
}) {
  const { t } = useTranslation();
  const palette = useChartPalette();
  const weekdayInitials = useMemo(
    () => getOrderedWeekdays(firstDayOfWeek, language).map((wd) => wd.slice(0, 1)),
    [firstDayOfWeek, language]
  );

  const nonZeroTotals = dailySpending.filter((d) => d.totalAmount > 0).map((d) => d.totalAmount);
  const maxDaily = nonZeroTotals.length > 0 ? Math.max(...nonZeroTotals) : 0;

  const option = useMemo<EChartsOption>(() => {
    const tooltipBase = buildTooltipBase(palette);
    const firstJsDay = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    const leadingBlanks =
      firstDayOfWeek === 1 ? (firstJsDay === 0 ? 6 : firstJsDay - 1) : firstJsDay;
    const totalCells = leadingBlanks + dailySpending.length;
    const numRows = Math.max(1, Math.ceil(totalCells / 7));

    interface HeatmapCellDatum {
      value: [number, number, number];
      dayItem: DailySpendingItem;
      itemStyle: {
        borderColor: string;
        borderWidth: number;
        borderRadius: number;
      };
    }

    const data: HeatmapCellDatum[] = dailySpending.map((d, idx) => {
      const cellIndex = leadingBlanks + idx;
      const col = cellIndex % 7;
      const row = Math.floor(cellIndex / 7);

      return {
        value: [col, row, d.totalAmount],
        dayItem: d,
        itemStyle: {
          borderColor: palette.surface,
          borderWidth: 3,
          borderRadius: 5,
        },
      };
    });

    const visualMapPieces =
      maxDaily <= 0
        ? [
            { lte: 0, color: palette.heatmapZero },
            { gt: 0, color: palette.heatmapRamp[0] },
          ]
        : [
            { lte: 0, color: palette.heatmapZero },
            { gt: 0, lte: maxDaily * 0.25, color: palette.heatmapRamp[0] },
            { gt: maxDaily * 0.25, lte: maxDaily * 0.5, color: palette.heatmapRamp[1] },
            { gt: maxDaily * 0.5, lte: maxDaily * 0.75, color: palette.heatmapRamp[2] },
            { gt: maxDaily * 0.75, color: palette.heatmapRamp[3] },
          ];

    return {
      animationDuration: 300,
      tooltip: {
        ...tooltipBase,
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as { data?: HeatmapCellDatum };
          const d = p.data?.dayItem;
          if (!d) return '';
          const countLabel = t('charts.countExpenses', {
            count: d.expenseCount,
            unit:
              d.expenseCount === 1
                ? t('common.expenseSingular')
                : t('common.expensePlural'),
          });
          return `
            <div style="min-width:165px;">
              <div style="font-weight:600;color:${palette.ink};margin-bottom:4px;">
                ${escapeHtml(formatDateDisplay(d.date))}
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
                <span style="color:${palette.inkMuted};font-size:11px;">${escapeHtml(countLabel)}</span>
                <span style="font-family:'Nunito','Zen Maru Gothic',sans-serif;font-variant-numeric:tabular-nums;font-weight:600;color:${palette.ink};">
                  ${escapeHtml(formatCurrency(d.totalAmount))}
                </span>
              </div>
            </div>
          `;
        },
      },
      visualMap: {
        show: false,
        type: 'piecewise',
        dimension: 2,
        seriesIndex: 0,
        pieces: visualMapPieces,
      },
      grid: {
        top: 24,
        right: 4,
        bottom: 4,
        left: 4,
      },
      xAxis: {
        type: 'category',
        position: 'top',
        data: weekdayInitials,
        axisLine: { show: false },
        axisTick: { show: false },
        splitArea: { show: false },
        axisLabel: {
          color: palette.inkMuted,
          fontSize: 11,
          fontWeight: 500,
          margin: 8,
        },
      },
      yAxis: {
        type: 'category',
        inverse: true,
        show: false,
        data: Array.from({ length: numRows }, (_, i) => String(i)),
      },
      series: [
        {
          name: t('charts.dailySpending'),
          type: 'heatmap',
          data,
          label: { show: false },
          emphasis: {
            itemStyle: {
              borderColor: palette.ink,
              borderWidth: 2,
            },
          },
        },
      ],
    };
  }, [dailySpending, firstDayOfWeek, maxDaily, month, palette, t, weekdayInitials, year]);

  return (
    <div className={CHART_CARD_CLASS}>
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-ink">{t('charts.dailySpending')}</h2>
        <p className="text-xs text-ink-muted mt-0.5">{t('charts.dailySpendingSubtitle')}</p>
      </div>

      {dailySpending.length === 0 ? (
        <div className="py-12 text-center text-xs text-ink-muted">{t('charts.noDailyData')}</div>
      ) : (
        <div className="w-full">
          <ReactECharts
            option={option}
            notMerge={true}
            style={{ height: 215, width: '100%' }}
          />
        </div>
      )}
    </div>
  );
}

function getCategorySpent(item: WeeklySpendingItem, category: KakeiboCategory): number {
  return item.spendingByCategory.find((s) => s.category === category)?.spentAmount ?? 0;
}

export function WeeklyStackedBarsChart({
  weeklySpending,
}: {
  weeklySpending: WeeklySpendingItem[];
}) {
  const { t } = useTranslation();
  const palette = useChartPalette();

  const option = useMemo<EChartsOption>(() => {
    const tooltipBase = buildTooltipBase(palette);

    return {
      animationDuration: 350,
      tooltip: {
        ...tooltipBase,
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
          shadowStyle: {
            color: palette.isDark ? 'rgba(255,255,255,0.04)' : 'rgba(37,36,34,0.04)',
          },
        },
        formatter: (params: unknown) => {
          const list = Array.isArray(params) ? params : [params];
          const first = list[0] as { dataIndex?: number } | undefined;
          const idx = first?.dataIndex ?? -1;
          const weekItem = weeklySpending[idx];
          if (!weekItem) return '';

          const rangeText =
            weekItem.dateFrom === weekItem.dateTo
              ? formatDateDisplay(weekItem.dateFrom)
              : `${formatDateDisplay(weekItem.dateFrom)} – ${formatDateDisplay(weekItem.dateTo)}`;
          const countLabel = t('charts.countExpenses', {
            count: weekItem.expenseCount,
            unit:
              weekItem.expenseCount === 1
                ? t('common.expenseSingular')
                : t('common.expensePlural'),
          });

          const rows = KAKEIBO_PILLARS.map((pillar) => {
            const val = getCategorySpent(weekItem, pillar.key);
            return `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:3px;">
                <span style="display:inline-flex;align-items:center;gap:6px;color:${palette.inkSecondary};">
                  <span style="width:8px;height:8px;border-radius:2px;background:${palette.pillars[pillar.key]};display:inline-block;"></span>
                  ${escapeHtml(t(`pillars.${pillar.key}.label`))}
                </span>
                <span style="font-family:'Nunito','Zen Maru Gothic',sans-serif;font-variant-numeric:tabular-nums;font-weight:500;">${escapeHtml(
                  formatCurrency(val)
                )}</span>
              </div>
            `;
          }).join('');

          return `
            <div style="min-width:205px;">
              <div style="margin-bottom:6px;">
                <div style="font-weight:600;color:${palette.ink};">
                  ${escapeHtml(t('charts.weekTooltip', { week: weekItem.week, count: countLabel }))}
                </div>
                <div style="font-size:11px;color:${palette.inkMuted};margin-top:1px;">
                  ${escapeHtml(rangeText)}
                </div>
              </div>
              ${rows}
              <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding-top:6px;margin-top:6px;border-top:1px solid ${palette.border};">
                <span style="font-weight:600;color:${palette.ink};">${escapeHtml(t('common.total'))}</span>
                <span style="font-family:'Nunito','Zen Maru Gothic',sans-serif;font-variant-numeric:tabular-nums;font-weight:600;color:${palette.ink};">
                  ${escapeHtml(formatCurrency(weekItem.totalAmount))}
                </span>
              </div>
            </div>
          `;
        },
      },
      grid: {
        top: 10,
        right: 8,
        bottom: 24,
        left: 8,
      },
      xAxis: {
        type: 'category',
        data: weeklySpending.map((w) => t('charts.weekLabel', { week: w.week })),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: palette.inkMuted,
          fontSize: 11,
          fontWeight: 500,
          margin: 8,
        },
      },
      yAxis: {
        type: 'value',
        show: false,
        min: 0,
        max: (val) => (val.max > 0 ? Math.ceil(val.max * 1.1) : 100),
      },
      series: KAKEIBO_PILLARS.map((pillar) => ({
        name: t(`pillars.${pillar.key}.label`),
        type: 'bar',
        stack: 'total',
        barMaxWidth: 32,
        itemStyle: {
          color: palette.pillars[pillar.key],
          borderColor: palette.surface,
          borderWidth: 2,
          borderRadius: 5,
        },
        data: weeklySpending.map((w) => {
          const spent = getCategorySpent(w, pillar.key);
          return spent > 0
            ? spent
            : {
                value: 0,
                itemStyle: {
                  borderWidth: 0,
                },
              };
        }),
      })),
    };
  }, [palette, t, weeklySpending]);

  return (
    <div className={CHART_CARD_CLASS}>
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-ink">{t('charts.weeklyBreakdown')}</h2>
        <p className="text-xs text-ink-muted mt-0.5">{t('charts.weeklyBreakdownSubtitle')}</p>
      </div>

      {weeklySpending.length === 0 ? (
        <div className="py-12 text-center text-xs text-ink-muted">
          {t('charts.noWeeklyData')}
        </div>
      ) : (
        <div className="w-full">
          <ReactECharts
            option={option}
            notMerge={true}
            style={{ height: 215, width: '100%' }}
          />
        </div>
      )}
    </div>
  );
}
