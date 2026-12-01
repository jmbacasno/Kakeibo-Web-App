import { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { useTranslation } from '../../../services/i18n';
import { KakeiboCategory, WeeklySpendingItem } from '../../../types/models';
import {
  formatCurrency,
  formatDateDisplay,
  KAKEIBO_PILLARS,
} from '../../../utils/formatters';
import {
  buildTooltipBase,
  CHART_CARD_CLASS,
  escapeHtml,
  useChartPalette,
} from './chartTheme';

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
