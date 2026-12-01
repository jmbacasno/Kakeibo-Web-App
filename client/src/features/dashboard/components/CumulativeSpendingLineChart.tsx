import { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { useTranslation } from '../../../services/i18n';
import { DailySpendingItem } from '../../../types/models';
import { formatCurrency, formatDateDisplay } from '../../../utils/formatters';
import {
  buildTooltipBase,
  CHART_CARD_CLASS,
  escapeHtml,
  useChartPalette,
} from './chartTheme';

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
