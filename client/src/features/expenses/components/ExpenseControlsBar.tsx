import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckSquare,
  Layers,
  MoreVertical,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useTranslation } from '../../../services/i18n';
import { Expense, KakeiboCategory } from '../../../types/models';
import { KAKEIBO_PILLARS } from '../../../utils/formatters';
import { ExpenseFilters } from '../expenseService';
import { PILLAR_APPEARANCE } from '../pillarAppearance';

export type ExpenseGroupBy = 'day' | 'week' | 'category' | 'none';

interface ExpenseControlsBarProps {
  filters: ExpenseFilters;
  searchInput: string;
  groupBy: ExpenseGroupBy;
  selectMode: boolean;
  selectedIds: Set<string>;
  visibleExpenses: Expense[];
  completedPlanIds: Set<string>;
  onSearchChange: (value: string) => void;
  onFiltersChange: (patch: Partial<ExpenseFilters>) => void;
  onGroupByChange: (groupBy: ExpenseGroupBy) => void;
  onToggleSelectMode: () => void;
  onToggleSelectAll: () => void;
  onRequestBulkDelete: () => void;
}

const SORT_OPTIONS: Array<{
  key: ExpenseFilters['sortBy'];
  labelKey: string;
  defaultOrder: ExpenseFilters['sortOrder'];
  ascHintKey: string;
  descHintKey: string;
}> = [
  {
    key: 'date',
    labelKey: 'expenses.sortDate',
    defaultOrder: 'desc',
    ascHintKey: 'expenses.sortOldest',
    descHintKey: 'expenses.sortNewest',
  },
  {
    key: 'amount',
    labelKey: 'expenses.sortAmount',
    defaultOrder: 'desc',
    ascHintKey: 'expenses.sortLowHigh',
    descHintKey: 'expenses.sortHighLow',
  },
  {
    key: 'title',
    labelKey: 'expenses.sortTitle',
    defaultOrder: 'asc',
    ascHintKey: 'expenses.sortAZ',
    descHintKey: 'expenses.sortZA',
  },
];

export default function ExpenseControlsBar({
  filters,
  searchInput,
  groupBy,
  selectMode,
  selectedIds,
  visibleExpenses,
  completedPlanIds,
  onSearchChange,
  onFiltersChange,
  onGroupByChange,
  onToggleSelectMode,
  onToggleSelectAll,
  onRequestBulkDelete,
}: ExpenseControlsBarProps) {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(Boolean(searchInput));
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handleMouseDown = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleChipClick = (category: '' | KakeiboCategory) => {
    const nextCategory = filters.category === category && category !== '' ? '' : category;
    onFiltersChange({ category: nextCategory, page: 1 });
  };

  const handleSelectSort = (
    sortKey: ExpenseFilters['sortBy'],
    defaultOrder: ExpenseFilters['sortOrder']
  ) => {
    if (filters.sortBy === sortKey) {
      onFiltersChange({
        sortBy: sortKey,
        sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc',
        page: 1,
      });
    } else {
      onFiltersChange({
        sortBy: sortKey,
        sortOrder: defaultOrder,
        page: 1,
      });
    }
    setMenuOpen(false);
  };

  const handleOpenSearch = () => {
    setMenuOpen(false);
    if (searchOpen) {
      onSearchChange('');
      setSearchOpen(false);
    } else {
      setSearchOpen(true);
      requestAnimationFrame(() => searchInputRef.current?.focus());
    }
  };

  const selectableIds = visibleExpenses
    .filter((exp) => !completedPlanIds.has(exp.monthlyPlanId))
    .map((exp) => exp.id);
  const selectableCount = selectableIds.length;
  const selectedCount = selectedIds.size;
  const allVisibleSelected =
    selectableCount > 0 && selectableIds.every((id) => selectedIds.has(id));

  const isSearchVisible = searchOpen || searchInput.length > 0;

  return (
    <div className="space-y-3">
      {/* Row: Pillar filter chips on left-most, triple-dot menu button on right-most */}
      <div className="flex items-center justify-between gap-3">
        <div
          role="group"
          aria-label={t('expenses.filterByPillarAria')}
          className="flex items-center gap-2 overflow-x-auto py-0.5 min-w-0"
        >
          <button
            type="button"
            aria-pressed={filters.category === ''}
            onClick={() => handleChipClick('')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-full border transition-colors whitespace-nowrap shrink-0 ${
              filters.category === ''
                ? 'bg-accent text-white border-accent'
                : 'bg-surface text-ink-secondary border-line hover:bg-subtle hover:text-ink'
            }`}
          >
            {t('common.all')}
          </button>

          {KAKEIBO_PILLARS.map((pillar) => {
            const active = filters.category === pillar.key;
            const appearance = PILLAR_APPEARANCE[pillar.key];

            return (
              <button
                key={pillar.key}
                type="button"
                aria-pressed={active}
                onClick={() => handleChipClick(pillar.key)}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-full border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? appearance.activeChipClass
                    : 'bg-surface text-ink-secondary border-line hover:bg-subtle hover:text-ink'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${appearance.dotClass}`}
                />
                <span>{t(`pillars.${pillar.key}.label`)}</span>
              </button>
            );
          })}
        </div>

        {/* Right-most triple-dot action menu */}
        <div ref={menuContainerRef} className="relative shrink-0">
          <button
            type="button"
            aria-label={t('expenses.listActionsAria')}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors ${
              menuOpen || isSearchVisible || selectMode || filters.sortBy !== 'date' || groupBy !== 'day'
                ? 'bg-surface border-line-strong text-ink hover:bg-subtle'
                : 'bg-surface border-line text-ink-secondary hover:bg-subtle hover:text-ink'
            }`}
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              aria-label={t('expenses.listMenuAria')}
              className="absolute right-0 mt-2 w-60 rounded-xl bg-surface border border-line shadow-lg py-1.5 z-30"
            >
              {/* Search */}
              <button
                type="button"
                role="menuitem"
                onClick={handleOpenSearch}
                className="w-full px-3.5 py-2 text-left text-xs font-medium text-ink hover:bg-subtle flex items-center justify-between gap-2 transition-colors"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Search className="w-3.5 h-3.5 text-ink-muted" />
                  <span>{isSearchVisible ? t('expenses.hideSearch') : t('common.search')}</span>
                </span>
                {searchInput && (
                  <span className="text-[11px] text-accent-text font-normal">
                    {t('expenses.active')}
                  </span>
                )}
              </button>

              <div className="my-1.5 border-t border-line" />

              {/* Sort by */}
              <div className="px-3.5 py-1 text-[11px] font-semibold text-ink-muted">
                {t('expenses.sortBy')}
              </div>
              {SORT_OPTIONS.map((option) => {
                const isActive = filters.sortBy === option.key;
                const hint =
                  filters.sortOrder === 'asc'
                    ? t(option.ascHintKey)
                    : t(option.descHintKey);
                return (
                  <button
                    key={option.key}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isActive}
                    onClick={() => handleSelectSort(option.key, option.defaultOrder)}
                    className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                      isActive
                        ? 'text-accent-text font-semibold bg-accent-soft/50'
                        : 'text-ink-secondary hover:bg-subtle hover:text-ink'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      {isActive ? (
                        <Check className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <span className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{t(option.labelKey)}</span>
                    </span>
                    {isActive && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted font-normal">
                        {hint}
                        {filters.sortOrder === 'asc' ? (
                          <ArrowUp className="w-3 h-3" />
                        ) : (
                          <ArrowDown className="w-3 h-3" />
                        )}
                      </span>
                    )}
                  </button>
                );
              })}

              <div className="my-1.5 border-t border-line" />

              {/* Group by */}
              <div className="px-3.5 py-1 text-[11px] font-semibold text-ink-muted">
                {t('expenses.groupBy')}
              </div>
              {(
                [
                  { key: 'day', labelKey: 'expenses.groupDay' },
                  { key: 'week', labelKey: 'expenses.groupWeek' },
                  { key: 'category', labelKey: 'expenses.groupCategory' },
                  { key: 'none', labelKey: 'expenses.groupNone' },
                ] as const
              ).map((option) => {
                const isActive = groupBy === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isActive}
                    onClick={() => {
                      onGroupByChange(option.key);
                      setMenuOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-xs flex items-center gap-2 transition-colors ${
                      isActive
                        ? 'text-accent-text font-semibold bg-accent-soft/50'
                        : 'text-ink-secondary hover:bg-subtle hover:text-ink'
                    }`}
                  >
                    {isActive ? (
                      <Check className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Layers className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                    )}
                    <span>{t(option.labelKey)}</span>
                  </button>
                );
              })}

              <div className="my-1.5 border-t border-line" />

              {/* Select (multi-selection) */}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onToggleSelectMode();
                  setMenuOpen(false);
                }}
                className={`w-full px-3.5 py-2 text-left text-xs font-medium flex items-center justify-between gap-2 transition-colors ${
                  selectMode
                    ? 'text-accent-text bg-accent-soft/50'
                    : 'text-ink hover:bg-subtle'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <CheckSquare className="w-3.5 h-3.5 text-ink-muted" />
                  <span>{selectMode ? t('expenses.exitSelection') : t('expenses.select')}</span>
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Collapsible inline search input triggered from menu */}
      {isSearchVisible && (
        <div className="relative">
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('expenses.searchPlaceholder')}
            aria-label={t('expenses.searchAria')}
            className="w-full pl-10 pr-10 py-2 text-sm bg-surface border border-line-strong rounded-xl text-ink placeholder:text-ink-placeholder focus:outline-none focus:border-accent-text"
          />
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              setSearchOpen(false);
            }}
            aria-label={t('expenses.clearSearchAria')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-ink-muted hover:text-ink hover:bg-subtle transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Multi-selection contextual bar */}
      {selectMode && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface border border-line-strong px-4 py-2.5">
          <div className="flex items-center gap-3 text-xs">
            <span className="font-semibold text-ink font-mono tabular-nums">
              {t('expenses.selectedCount', { count: selectedCount })}
            </span>
            {selectableCount > 0 && (
              <button
                type="button"
                onClick={onToggleSelectAll}
                className="font-medium text-accent-text hover:underline"
              >
                {allVisibleSelected
                  ? t('expenses.deselectPage')
                  : t('expenses.selectAllOnPage')}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={selectedCount === 0}
              onClick={onRequestBulkDelete}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-danger-accent hover:bg-danger-hover rounded-lg transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t('expenses.deleteSelected')}</span>
            </button>
            <button
              type="button"
              onClick={onToggleSelectMode}
              className="px-3 py-1.5 text-xs font-medium text-ink-secondary bg-surface border border-line-strong rounded-lg hover:bg-subtle transition-colors"
            >
              {t('common.done')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
