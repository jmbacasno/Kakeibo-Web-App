import { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { useTranslation } from '../../../services/i18n';
import {
  DailySpendingItem,
  FirstDayOfWeek,
  SupportedLanguage,
} from '../../../types/models';
import {
  formatCurrency,
  formatDateDisplay,
  getOrderedWeekdays,
} from '../../../utils/formatters';
import {
  buildTooltipBase,
  CHART_CARD_CLASS,
  escapeHtml,
  useChartPalette,
} from './chartTheme';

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
