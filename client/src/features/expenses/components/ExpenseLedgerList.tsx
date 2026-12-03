import { useMemo } from 'react';
import { ChevronDown, Copy, Edit3, MoreVertical, Trash2 } from 'lucide-react';
import {
  Button,
  Checkbox,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from '../../../components/ui/common';
import { useTranslation } from '../../../services/i18n';
import { Expense, KakeiboCategory, SupportedLanguage } from '../../../types/models';
import {
  formatCurrency,
  formatDateDisplay,
  getDaysInMonth,
  getShortMonthName,
  KAKEIBO_PILLAR_META,
  KAKEIBO_PILLARS,
} from '../../../utils/formatters';
import { ExpenseGroupBy } from './ExpenseControlsBar';
import ExpenseSlipCard from './ExpenseSlipCard';

interface ExpenseLedgerListProps {
  expenses: Expense[];
  totalCount?: number;
  hasMore?: boolean;
  onShowMore?: () => void;
  completedPlanIds: Set<string>;
  groupBy?: ExpenseGroupBy;
  selectMode?: boolean;
  selectedIds?: Set<string>;
  onToggleSelect?: (id: string) => void;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
  onDuplicate?: (expense: Expense) => void;
}

interface ExpenseGroup {
  key: string;
  label: string;
  items: Expense[];
  subtotal: number;
}

function getWeekGroupMeta(
  dateStr: string,
  language: SupportedLanguage,
  t: (key: string, vars?: Record<string, string | number>) => string
): { key: string; label: string } {
  const clean = dateStr.slice(0, 10);
  const [year, month, day] = clean.split('-').map(Number);
  if (!year || !month || !day) {
    return { key: 'Undated', label: t('common.undated') };
  }
  const weekNum = Math.min(Math.ceil(day / 7), 4);
  const startDay = (weekNum - 1) * 7 + 1;
  const lastDayOfMonth = getDaysInMonth(year, month);
  const endDay = weekNum === 4 ? lastDayOfMonth : Math.min(weekNum * 7, lastDayOfMonth);
  const shortMonth = getShortMonthName(month, language);

  const range =
    language === 'ja'
      ? t('expenses.weekRangeJa', { year, month: shortMonth, start: startDay, end: endDay })
      : t('expenses.weekRangeEn', { year, month: shortMonth, start: startDay, end: endDay });

  return {
    key: `${year}-${String(month).padStart(2, '0')}-W${weekNum}`,
    label: t('expenses.weekGroupLabel', { week: weekNum, range }),
  };
}

function groupExpenses(
  expenses: Expense[],
  groupBy: ExpenseGroupBy,
  language: SupportedLanguage,
  t: (key: string, vars?: Record<string, string | number>) => string
): ExpenseGroup[] {
  if (groupBy === 'none') {
    if (expenses.length === 0) {
      return [];
    }

    const subtotalCents = expenses.reduce(
      (sum, exp) => sum + Math.round(Number(exp.amount || 0) * 100),
      0
    );

    return [
      {
        key: 'Expenses',
        label: t('nav.expenses'),
        items: expenses,
        subtotal: subtotalCents / 100,
      },
    ];
  }

  const map = new Map<string, { label: string; items: Expense[]; subtotalCents: number }>();

  const appendToGroup = (key: string, label: string, exp: Expense) => {
    const existing = map.get(key);
    const cents = Math.round(Number(exp.amount || 0) * 100);
    if (existing) {
      map.set(key, {
        label: existing.label,
        items: [...existing.items, exp],
        subtotalCents: existing.subtotalCents + cents,
      });
    } else {
      map.set(key, { label, items: [exp], subtotalCents: cents });
    }
  };

  if (groupBy === 'category') {
    for (const pillar of KAKEIBO_PILLARS) {
      const pillarLabel = t(`pillars.${pillar.key}.label`);
      for (const exp of expenses) {
        if (exp.category === pillar.key) {
          appendToGroup(pillar.key, pillarLabel, exp);
        }
      }
    }
    for (const exp of expenses) {
      if (!KAKEIBO_PILLAR_META[exp.category as KakeiboCategory]) {
        appendToGroup(exp.category, exp.categoryLabel, exp);
      }
    }
  } else if (groupBy === 'week') {
    for (const exp of expenses) {
      const meta = exp.date
        ? getWeekGroupMeta(exp.date, language, t)
        : { key: 'Undated', label: t('common.undated') };
      appendToGroup(meta.key, meta.label, exp);
    }
  } else {
    for (const exp of expenses) {
      const dateKey = exp.date ? exp.date.slice(0, 10) : 'Undated';
      const label = dateKey === 'Undated' ? t('common.undated') : formatDateDisplay(dateKey);
      appendToGroup(dateKey, label, exp);
    }
  }

  return Array.from(map.entries()).map(([key, value]) => ({
    key,
    label: value.label,
    items: value.items,
    subtotal: value.subtotalCents / 100,
  }));
}

export default function ExpenseLedgerList({
  expenses,
  totalCount = expenses.length,
  hasMore = false,
  onShowMore,
  completedPlanIds,
  groupBy = 'day',
  selectMode = false,
  selectedIds,
  onToggleSelect,
  onEdit,
  onDelete,
  onDuplicate,
}: ExpenseLedgerListProps) {
  const { t, currentLanguage } = useTranslation();

  const groups = useMemo(
    () => groupExpenses(expenses, groupBy, currentLanguage, t),
    [expenses, groupBy, currentLanguage, t]
  );

  const renderExpenseCard = (exp: Expense) => {
    const isRowLocked = completedPlanIds.has(exp.monthlyPlanId);
    const isSelected = Boolean(selectedIds?.has(exp.id));

    const leading = selectMode ? (
      <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
        <Checkbox
          isSelected={isSelected}
          isDisabled={isRowLocked}
          onChange={() => onToggleSelect?.(exp.id)}
          aria-label={t('expenses.selectExpenseAria', { title: exp.title })}
        />
      </div>
    ) : undefined;

    const trailing = (
      <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
        <MenuTrigger>
          <Button
            variant="ghost"
            size="icon"
            isDisabled={isRowLocked}
            aria-label={t('expenses.expenseActionsAria', { title: exp.title })}
            className="size-8 rounded-lg text-ink-muted hover:text-ink-secondary hover:bg-subtle data-[hovered]:bg-subtle data-[hovered]:text-ink-secondary"
          >
            <MoreVertical className="w-4 h-4" />
          </Button>

          <MenuContent
            aria-label={t('expenses.expenseActionsAria', { title: exp.title })}
            popoverClassName="w-40 py-1 rounded-xl"
          >
            <MenuItem
              onAction={() => onEdit(exp)}
              className="px-3 py-2 justify-start gap-2.5 font-medium text-ink"
            >
              <Edit3 className="w-3.5 h-3.5 text-ink-muted shrink-0" />
              <span>{t('common.edit')}</span>
            </MenuItem>

            {onDuplicate && (
              <MenuItem
                onAction={() => onDuplicate(exp)}
                className="px-3 py-2 justify-start gap-2.5 font-medium text-ink"
              >
                <Copy className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                <span>{t('common.duplicate')}</span>
              </MenuItem>
            )}

            <MenuSeparator className="my-1" />

            <MenuItem
              tone="danger"
              onAction={() => onDelete(exp)}
              className="px-3 py-2 justify-start gap-2.5"
            >
              <Trash2 className="w-3.5 h-3.5 shrink-0" />
              <span>{t('common.delete')}</span>
            </MenuItem>
          </MenuContent>
        </MenuTrigger>
      </div>
    );

    return (
      <ExpenseSlipCard
        key={exp.id}
        expense={exp}
        showDate={groupBy !== 'day'}
        showNotes
        isSelected={isSelected}
        clickable={selectMode && !isRowLocked}
        onClick={
          selectMode && !isRowLocked && onToggleSelect
            ? () => onToggleSelect(exp.id)
            : undefined
        }
        leading={leading}
        trailing={trailing}
      />
    );
  };

  return (
    <div className="space-y-6">
      <div className="space-y-6">
        {groups.map((group) => (
          <section key={group.key} className="space-y-2">
            <div className="flex items-center justify-between gap-3 px-1 pb-1.5 border-b border-line">
              <span className="text-xs font-semibold text-ink-muted font-mono tabular-nums">
                {group.label} ({group.items.length})
              </span>
              <span className="text-xs font-semibold text-ink font-mono tabular-nums whitespace-nowrap">
                {formatCurrency(group.subtotal)}
              </span>
            </div>

            <div className="space-y-2">{group.items.map(renderExpenseCard)}</div>
          </section>
        ))}
      </div>

      {hasMore && onShowMore && (
        <div className="paper-sheet paper-shadow border border-line rounded-sm px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-ink-muted font-mono tabular-nums">
            {t('expenses.showingCount', {
              shown: expenses.length,
              total: totalCount,
              unit: totalCount === 1 ? t('common.expenseSingular') : t('common.expensePlural'),
            })}
          </span>
          <Button variant="outline" size="sm" onPress={onShowMore} className="gap-1.5">
            <span>{t('expenses.showMore')}</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}
    </div>
  );
}
