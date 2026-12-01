import { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { useTranslation } from '../../../services/i18n';
import { CategoryBreakdownEntry } from '../../../types/models';
import { formatCurrency } from '../../../utils/formatters';
import {
  buildTooltipBase,
  CHART_CARD_CLASS,
  escapeHtml,
  normalizeCategoryBreakdown,
  useChartPalette,
} from './chartTheme';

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
