import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Copy, Edit3, MoreVertical, Trash2 } from 'lucide-react';
import { useTranslation } from '../../../services/i18n';
import { Expense, KakeiboCategory, SupportedLanguage } from '../../../types/models';
import {
  formatCurrency,
  formatDateDisplay,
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
  const lastDayOfMonth = new Date(year, month, 0).getDate();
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

  if (groupBy === 'none') {
    return [];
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
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const openMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (openMenuId === null) return;

    const handleMouseDown = (event: MouseEvent) => {
      if (openMenuRef.current && !openMenuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenuId(null);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenuId]);

  const groups = useMemo(
    () => groupExpenses(expenses, groupBy, currentLanguage, t),
    [expenses, groupBy, currentLanguage, t]
  );

  const renderExpenseCard = (exp: Expense) => {
    const isRowLocked = completedPlanIds.has(exp.monthlyPlanId);
    const isSelected = Boolean(selectedIds?.has(exp.id));
    const isMenuOpen = openMenuId === exp.id && !isRowLocked;

    const leading = selectMode ? (
      <div className="pt-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
        <input
          type="checkbox"
          checked={isSelected}
          disabled={isRowLocked}
          onChange={() => onToggleSelect?.(exp.id)}
          aria-label={t('expenses.selectExpenseAria', { title: exp.title })}
          className="w-4 h-4 rounded border-line-strong text-accent focus:ring-accent cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        />
      </div>
    ) : undefined;

    const trailing = (
      <div
        ref={isMenuOpen ? openMenuRef : undefined}
        className="relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          disabled={isRowLocked}
          onClick={() => setOpenMenuId((prev) => (prev === exp.id ? null : exp.id))}
          aria-label={t('expenses.expenseActionsAria', { title: exp.title })}
          aria-haspopup="menu"
          aria-expanded={isMenuOpen}
          title={
            isRowLocked
              ? t('common.monthReflectionIsCompleted')
              : t('expenses.expenseActionsAria', { title: exp.title })
          }
          className={`p-1.5 rounded-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
            isMenuOpen
              ? 'bg-subtle text-ink'
              : `text-ink-muted hover:bg-subtle ${!isRowLocked ? 'group-hover:text-ink' : ''}`
          }`}
        >
          <MoreVertical className="w-4 h-4" />
        </button>

        {isMenuOpen && (
          <div
            role="menu"
            aria-label={t('expenses.expenseActionsAria', { title: exp.title })}
            className="absolute right-0 mt-1.5 w-44 rounded-lg bg-surface border border-line shadow-lg py-1 z-30"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpenMenuId(null);
                onEdit(exp);
              }}
              className="w-full px-3 py-2 text-left text-xs font-medium text-ink hover:bg-subtle flex items-center gap-2.5 transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5 text-ink-muted shrink-0" />
              <span>{t('common.edit')}</span>
            </button>

            {onDuplicate && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpenMenuId(null);
                  onDuplicate(exp);
                }}
                className="w-full px-3 py-2 text-left text-xs font-medium text-ink hover:bg-subtle flex items-center gap-2.5 transition-colors"
              >
                <Copy className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                <span>{t('common.duplicate')}</span>
              </button>
            )}

            <div className="my-1 border-t border-line" />

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpenMenuId(null);
                onDelete(exp);
              }}
              className="w-full px-3 py-2 text-left text-xs font-medium text-danger hover:bg-danger-bg flex items-center gap-2.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5 shrink-0" />
              <span>{t('common.delete')}</span>
            </button>
          </div>
        )}
      </div>
    );

    return (
      <ExpenseSlipCard
        key={exp.id}
        expense={exp}
        showDate={groupBy !== 'day'}
        showNotes
        isLocked={isRowLocked}
        isSelected={isSelected}
        isElevated={isMenuOpen}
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
      {groupBy === 'none' ? (
        <div className="space-y-2.5">{expenses.map(renderExpenseCard)}</div>
      ) : (
        <div className="space-y-6">
          {groups.map((group) => (
            <section key={group.key} className="space-y-2.5">
              <div className="flex items-center justify-between gap-3 px-1 pb-1.5 border-b border-line">
                <span className="text-xs font-semibold text-ink-muted font-mono tabular-nums">
                  {group.label} ({group.items.length})
                </span>
                <span className="text-xs font-semibold text-ink font-mono tabular-nums whitespace-nowrap">
                  {formatCurrency(group.subtotal)}
                </span>
              </div>

              <div className="space-y-2.5">{group.items.map(renderExpenseCard)}</div>
            </section>
          ))}
        </div>
      )}

      {hasMore && onShowMore && (
        <div className="paper-sheet paper-shadow border border-line rounded-sm px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-ink-muted font-mono tabular-nums">
            {t('expenses.showingCount', {
              shown: expenses.length,
              total: totalCount,
              unit: totalCount === 1 ? t('common.expenseSingular') : t('common.expensePlural'),
            })}
          </span>
          <button
            type="button"
            onClick={onShowMore}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-ink-secondary bg-surface border border-line-strong rounded-lg hover:bg-subtle hover:text-ink transition-colors whitespace-nowrap"
          >
            <span>{t('expenses.showMore')}</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
