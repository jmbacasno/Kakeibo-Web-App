import { useRef, useState } from 'react';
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
import {
  Button,
  Input,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuSection,
  MenuSeparator,
  MenuTrigger,
  ScrollArea,
} from '../../../components/ui/common';
import { useTranslation } from '../../../services/i18n';
import { ExpenseGroupBy } from '../../../stores/expenseFiltersStore';
import { Expense, KakeiboCategory } from '../../../types/models';
import { KAKEIBO_PILLARS } from '../../../utils/formatters';
import { ExpenseFilters } from '../expenseService';
import { PILLAR_APPEARANCE } from '../pillarAppearance';

export type { ExpenseGroupBy };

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
  const [searchOpen, setSearchOpen] = useState(Boolean(searchInput));
  const searchInputRef = useRef<HTMLInputElement>(null);

  const handleChipClick = (category: '' | KakeiboCategory) => {
    const nextCategory = filters.category === category && category !== '' ? '' : category;
    onFiltersChange({ category: nextCategory });
  };

  const handleSelectSort = (
    sortKey: ExpenseFilters['sortBy'],
    defaultOrder: ExpenseFilters['sortOrder']
  ) => {
    if (filters.sortBy === sortKey) {
      onFiltersChange({
        sortBy: sortKey,
        sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc',
      });
    } else {
      onFiltersChange({
        sortBy: sortKey,
        sortOrder: defaultOrder,
      });
    }
  };

  const handleOpenSearch = () => {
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
  const hasActiveControls =
    isSearchVisible || selectMode || filters.sortBy !== 'date' || groupBy !== 'day';

  return (
    <div className="space-y-3">
      {/* Row: Pillar filter chips on left-most, triple-dot menu button on right-most */}
      <div className="flex items-center justify-between gap-3">
        <ScrollArea className="min-w-0 py-0.5 overflow-x-auto overflow-y-hidden">
          <div
            role="group"
            aria-label={t('expenses.filterByPillarAria')}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              aria-pressed={filters.category === ''}
              onClick={() => handleChipClick('')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-full border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-full border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
        </ScrollArea>

        {/* Right-most triple-dot action menu */}
        <div className="shrink-0">
          <MenuTrigger>
            <Button
              variant="outline"
              size="icon"
              aria-label={t('expenses.listActionsAria')}
              className={
                hasActiveControls
                  ? 'border-line-strong text-ink'
                  : 'border-line text-ink-secondary'
              }
            >
              <MoreVertical className="w-4 h-4" />
            </Button>

            <MenuContent
              aria-label={t('expenses.listMenuAria')}
              popoverClassName="w-60"
            >
              <MenuItem onAction={handleOpenSearch} className="font-medium text-ink">
                <span className="inline-flex items-center gap-2.5">
                  <Search className="w-3.5 h-3.5 text-ink-muted" />
                  <span>{isSearchVisible ? t('expenses.hideSearch') : t('common.search')}</span>
                </span>
                {searchInput && (
                  <span className="text-[11px] text-accent-text font-normal">
                    {t('expenses.active')}
                  </span>
                )}
              </MenuItem>

              <MenuSeparator />

              <MenuSection>
                <MenuLabel>{t('expenses.sortBy')}</MenuLabel>
                {SORT_OPTIONS.map((option) => {
                  const isActive = filters.sortBy === option.key;
                  const hint =
                    filters.sortOrder === 'asc'
                      ? t(option.ascHintKey)
                      : t(option.descHintKey);
                  return (
                    <MenuItem
                      key={option.key}
                      active={isActive}
                      onAction={() => handleSelectSort(option.key, option.defaultOrder)}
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
                    </MenuItem>
                  );
                })}
              </MenuSection>

              <MenuSeparator />

              <MenuSection>
                <MenuLabel>{t('expenses.groupBy')}</MenuLabel>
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
                    <MenuItem
                      key={option.key}
                      active={isActive}
                      onAction={() => onGroupByChange(option.key)}
                      className="justify-start"
                    >
                      {isActive ? (
                        <Check className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Layers className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                      )}
                      <span>{t(option.labelKey)}</span>
                    </MenuItem>
                  );
                })}
              </MenuSection>

              <MenuSeparator />

              <MenuItem
                active={selectMode}
                onAction={onToggleSelectMode}
                className={selectMode ? 'font-medium' : 'font-medium text-ink'}
              >
                <span className="inline-flex items-center gap-2.5">
                  <CheckSquare className="w-3.5 h-3.5 text-ink-muted" />
                  <span>{selectMode ? t('expenses.exitSelection') : t('expenses.select')}</span>
                </span>
              </MenuItem>
            </MenuContent>
          </MenuTrigger>
        </div>
      </div>

      {/* Collapsible inline search input triggered from menu */}
      {isSearchVisible && (
        <div className="relative">
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            ref={searchInputRef}
            type="text"
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('expenses.searchPlaceholder')}
            aria-label={t('expenses.searchAria')}
            className="h-auto pl-10 pr-10 py-2 rounded-xl focus:ring-0"
          />
          <Button
            variant="ghost"
            size="iconSm"
            onPress={() => {
              onSearchChange('');
              setSearchOpen(false);
            }}
            aria-label={t('expenses.clearSearchAria')}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-ink-muted hover:text-ink"
          >
            <X className="w-4 h-4" />
          </Button>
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
                className="font-medium text-accent-text hover:underline cursor-pointer"
              >
                {allVisibleSelected
                  ? t('expenses.deselectShown')
                  : t('expenses.selectAllShown')}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="destructive"
              size="sm"
              isDisabled={selectedCount === 0}
              onPress={onRequestBulkDelete}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t('expenses.deleteSelected')}</span>
            </Button>
            <Button variant="outline" size="sm" onPress={onToggleSelectMode}>
              {t('common.done')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
