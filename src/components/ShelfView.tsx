import {ArrowLeftRight, ArrowRight, Check, ChevronDown, Plus, Trash2, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import {SUBSTITUTE_RULES} from '../data/ingredients';
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  CustomSubstituteRule,
  IngredientCategory,
  IngredientDef,
  Recipe,
  UserPreferences,
} from '../types';
import {countRecipesUnlockedBy, countRecipesUsing, formatFallbackName} from '../utils/matcher';
import {IngredientTypeahead} from './IngredientTypeahead';

interface ShelfViewProps {
  allIngredients: IngredientDef[];
  shelfIds: string[];
  recipes: Recipe[];
  preferences: UserPreferences;
  customSubstitutes: CustomSubstituteRule[];
  onAddToShelf: (ingredientId: string) => void;
  onRemoveFromShelf: (ingredientId: string) => void;
  onCreateIngredient: (name: string, category: IngredientCategory) => void;
  onAddSubstitute: (fromId: string, toId: string, bidirectional: boolean) => void;
  onRemoveSubstitute: (ruleId: string) => void;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
}

export function ShelfView({
  allIngredients,
  shelfIds,
  recipes,
  preferences,
  customSubstitutes,
  onAddToShelf,
  onRemoveFromShelf,
  onCreateIngredient,
  onAddSubstitute,
  onRemoveSubstitute,
  onUpdatePreferences,
}: ShelfViewProps) {
  const [filterCategory, setFilterCategory] = useState<'all' | IngredientCategory>('all');
  const [showAllOptions, setShowAllOptions] = useState(false);
  const [subsOpen, setSubsOpen] = useState(false);
  const [showBuiltInRules, setShowBuiltInRules] = useState(false);

  // New custom substitute form state
  const [subFrom, setSubFrom] = useState<IngredientDef | null>(null);
  const [subTo, setSubTo] = useState<IngredientDef | null>(null);
  const [viceVersa, setViceVersa] = useState(false);
  const [subError, setSubError] = useState<string | null>(null);

  const shelfSet = useMemo(() => new Set(shelfIds), [shelfIds]);
  const ingredientMap = useMemo(
    () => Object.fromEntries(allIngredients.map((i) => [i.id, i])),
    [allIngredients]
  );

  const recipeCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const ing of allIngredients) {
      map[ing.id] = countRecipesUsing(ing.id, recipes);
    }
    return map;
  }, [allIngredients, recipes]);

  const unlockedCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const ing of allIngredients) {
      if (!shelfSet.has(ing.id)) {
        map[ing.id] = countRecipesUnlockedBy(
          ing.id,
          recipes,
          shelfIds,
          ingredientMap,
          preferences,
          customSubstitutes
        );
      }
    }
    return map;
  }, [allIngredients, shelfSet, recipes, shelfIds, ingredientMap, preferences, customSubstitutes]);

  const activeBuiltInRules = useMemo(() => {
    return SUBSTITUTE_RULES.filter((r) => {
      if (r.tier === 'family') return preferences.allowFamilyMatches;
      if (r.tier === 'swap') return preferences.allowCommonSwaps;
      if (r.tier === 'citrus') return preferences.allowCitrusSwaps;
      return false;
    });
  }, [preferences]);

  const activeCategoryLabels = useMemo(() => {
    const labels: string[] = [];
    if (preferences.allowFamilyMatches) labels.push('Same family');
    if (preferences.allowCommonSwaps) labels.push('Common swaps');
    if (preferences.allowCitrusSwaps) labels.push('Lemon ↔ lime');
    if (customSubstitutes.length > 0) {
      labels.push(
        `${customSubstitutes.length} custom ${customSubstitutes.length === 1 ? 'rule' : 'rules'}`
      );
    }
    return labels.length > 0 ? labels.join(' · ') : 'None enabled';
  }, [preferences, customSubstitutes]);

  function handleCreateRule(e: React.FormEvent) {
    e.preventDefault();
    if (!subFrom || !subTo) {
      setSubError('Choose both ingredients before adding a rule.');
      return;
    }
    if (subFrom.id === subTo.id) {
      setSubError('Choose two different ingredients.');
      return;
    }
    const duplicate = customSubstitutes.some(
      (r) =>
        (r.from === subFrom.id && r.to === subTo.id) ||
        (r.bidirectional && r.from === subTo.id && r.to === subFrom.id)
    );
    if (duplicate) {
      setSubError('That substitute rule already exists.');
      return;
    }
    onAddSubstitute(subFrom.id, subTo.id, viceVersa);
    setSubFrom(null);
    setSubTo(null);
    setViceVersa(false);
    setSubError(null);
  }

  const grouped = useMemo(() => {
    const categories = filterCategory === 'all' ? CATEGORY_ORDER : [filterCategory];
    return categories.map((cat) => {
      const items = allIngredients
        .filter((i) => i.category === cat)
        .sort((a, b) => {
          const aOn = shelfSet.has(a.id) ? 0 : 1;
          const bOn = shelfSet.has(b.id) ? 0 : 1;
          if (aOn !== bOn) return aOn - bOn;
          const countDiff = (recipeCounts[b.id] ?? 0) - (recipeCounts[a.id] ?? 0);
          if (countDiff !== 0) return countDiff;
          return a.name.localeCompare(b.name);
        });
      const onShelfCount = items.filter((i) => shelfSet.has(i.id)).length;
      return {
        category: cat,
        label: CATEGORY_LABELS[cat],
        items: showAllOptions || onShelfCount === 0 ? items : items,
        onShelfCount,
      };
    });
  }, [allIngredients, filterCategory, shelfSet, recipeCounts, showAllOptions]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          My Shelf
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          <span className="font-mono tabular-nums text-slate-900">{shelfIds.length}</span>{' '}
          {shelfIds.length === 1 ? 'item' : 'items'} saved locally. Add or toggle bottles to update your drink matches immediately.
        </p>
      </div>

      {/* Typeahead quick add */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
        <label className="mb-2 block text-xs font-medium text-slate-700">
          Quickly add a bottle, mixer, or custom ingredient
        </label>
        <IngredientTypeahead
          allIngredients={allIngredients}
          excludeIds={shelfSet}
          placeholder="Type e.g. Gin, Bourbon, Sprite, Lemonade, Campari..."
          onSelect={(item) => onAddToShelf(item.id)}
          onCreateNew={(name) => onCreateIngredient(name, 'pantry')}
        />
      </div>

      {/* Collapsible Matching & Substitute Rules */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <button
          type="button"
          onClick={() => setSubsOpen((prev) => !prev)}
          aria-expanded={subsOpen}
          className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left sm:px-5 hover:bg-slate-50 transition-colors rounded-xl"
        >
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-900">Substitutes</h2>
            <p className="mt-0.5 truncate text-xs text-slate-500">{activeCategoryLabels}</p>
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
              subsOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {subsOpen && (
          <div className="space-y-6 border-t border-slate-200 px-4 py-5 sm:px-5">
            {/* Configured substitutes summary & toggles */}
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-semibold text-slate-900">Configured substitutes</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Toggle built-in groups or manage your custom rules below.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs text-slate-700">
                <label className="inline-flex cursor-pointer items-center gap-2 select-none">
                  <input
                    type="checkbox"
                    checked={preferences.allowFamilyMatches}
                    onChange={(e) => onUpdatePreferences({allowFamilyMatches: e.target.checked})}
                    className="h-4 w-4 rounded border-slate-300 accent-slate-900"
                  />
                  <span>Same family (any gin, rum, whiskey, cola)</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 select-none">
                  <input
                    type="checkbox"
                    checked={preferences.allowCommonSwaps}
                    onChange={(e) => onUpdatePreferences({allowCommonSwaps: e.target.checked})}
                    className="h-4 w-4 rounded border-slate-300 accent-slate-900"
                  />
                  <span>Common swaps (vodka↔gin, lemonade↔Sprite)</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 select-none">
                  <input
                    type="checkbox"
                    checked={preferences.allowCitrusSwaps}
                    onChange={(e) => onUpdatePreferences({allowCitrusSwaps: e.target.checked})}
                    className="h-4 w-4 rounded border-slate-300 accent-slate-900"
                  />
                  <span>Lemon ↔ lime juice</span>
                </label>
              </div>

              {/* User custom rules list */}
              {customSubstitutes.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-medium text-slate-500">Custom rules</div>
                  <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-slate-50/60">
                    {customSubstitutes.map((rule) => {
                      const fromName = ingredientMap[rule.from]?.name ?? formatFallbackName(rule.from);
                      const toName = ingredientMap[rule.to]?.name ?? formatFallbackName(rule.to);
                      return (
                        <li
                          key={rule.id}
                          className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                        >
                          <div className="flex flex-wrap items-center gap-2 min-w-0 text-slate-800">
                            <span className="font-medium">{fromName}</span>
                            {rule.bidirectional ? (
                              <ArrowLeftRight
                                className="h-3.5 w-3.5 shrink-0 text-slate-400"
                                aria-label="vice versa"
                              />
                            ) : (
                              <ArrowRight
                                className="h-3.5 w-3.5 shrink-0 text-slate-400"
                                aria-label="with"
                              />
                            )}
                            <span className="font-medium">{toName}</span>
                            <span className="text-xs text-slate-500">
                              {rule.bidirectional ? '· vice versa ok' : '· one-way'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveSubstitute(rule.id)}
                            aria-label={`Remove rule for ${fromName} and ${toName}`}
                            className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* Built-in active rules preview */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setShowBuiltInRules((v) => !v)}
                  className="text-xs font-medium text-slate-600 underline underline-offset-2 hover:text-slate-900"
                >
                  {showBuiltInRules
                    ? 'Hide built-in rules'
                    : `Show ${activeBuiltInRules.length} active built-in rules`}
                </button>
                {showBuiltInRules && (
                  activeBuiltInRules.length === 0 ? (
                    <p className="text-xs text-slate-500">No built-in substitute groups are turned on.</p>
                  ) : (
                    <div className="grid grid-cols-1 gap-x-6 gap-y-1.5 rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs text-slate-600 sm:grid-cols-2">
                      {activeBuiltInRules.map((rule) => (
                        <div key={`${rule.from}-${rule.to}-${rule.tier}`} className="flex items-center gap-1.5">
                          <span className="font-medium text-slate-800">
                            {ingredientMap[rule.from]?.name ?? formatFallbackName(rule.from)}
                          </span>
                          <span className="text-slate-400">→</span>
                          <span>
                            {ingredientMap[rule.to]?.name ?? formatFallbackName(rule.to)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Create new substitute rule form */}
            <form
              onSubmit={handleCreateRule}
              className="space-y-3 border-t border-slate-200 pt-5"
            >
              <h3 className="text-xs font-semibold text-slate-900">Create new substitute rule</h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-xs text-slate-600">Substitute</label>
                  <IngredientTypeahead
                    compact
                    allIngredients={allIngredients}
                    initialValue={subFrom?.name ?? ''}
                    clearOnSelect={false}
                    placeholder="e.g. Cachaça, Triple Sec..."
                    onInputChange={() => {
                      if (subFrom) setSubFrom(null);
                      if (subError) setSubError(null);
                    }}
                    onSelect={(item) => {
                      setSubFrom(item);
                      setSubError(null);
                    }}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs text-slate-600">With</label>
                  <IngredientTypeahead
                    compact
                    allIngredients={allIngredients}
                    initialValue={subTo?.name ?? ''}
                    clearOnSelect={false}
                    placeholder="e.g. White Rum, Cointreau..."
                    onInputChange={() => {
                      if (subTo) setSubTo(null);
                      if (subError) setSubError(null);
                    }}
                    onSelect={(item) => {
                      setSubTo(item);
                      setSubError(null);
                    }}
                  />
                </div>
              </div>

              {subError && <p className="text-xs text-red-600">{subError}</p>}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-700 select-none">
                  <input
                    type="checkbox"
                    checked={viceVersa}
                    onChange={(e) => setViceVersa(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-slate-900"
                  />
                  <span>Vice versa ok?</span>
                </label>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white whitespace-nowrap hover:bg-slate-800 transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add rule
                </button>
              </div>
            </form>
          </div>
        )}
      </section>

      {/* Category filter row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter ingredients by category">
          <button
            type="button"
            onClick={() => setFilterCategory('all')}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              filterCategory === 'all'
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            All Categories
          </button>
          {CATEGORY_ORDER.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                filterCategory === cat
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {CATEGORY_LABELS[cat].split(' ')[0]}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowAllOptions((v) => !v)}
          className="text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
        >
          {showAllOptions ? 'Show compact lists' : 'Show all ingredients'}
        </button>
      </div>

      {/* Categorized inventory lists */}
      <div className="space-y-8">
        {grouped.map(({category, label, items, onShelfCount}) => {
          const displayed = showAllOptions ? items : items.slice(0, Math.max(onShelfCount + 6, 8));
          const hiddenCount = items.length - displayed.length;

          return (
            <section key={category} className="space-y-3">
              <div className="flex items-baseline justify-between border-b border-slate-200 pb-2">
                <h3 className="text-sm font-semibold text-slate-900">{label}</h3>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {onShelfCount} on shelf
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {displayed.map((item) => {
                  const onShelf = shelfSet.has(item.id);
                  const usedIn = recipeCounts[item.id] ?? 0;
                  const unlocks = unlockedCounts[item.id] ?? 0;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => (onShelf ? onRemoveFromShelf(item.id) : onAddToShelf(item.id))}
                      className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                        onShelf
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">{item.name}</div>
                        <div
                          className={`mt-0.5 text-xs ${
                            onShelf ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          {onShelf
                            ? usedIn > 0
                              ? `In ${usedIn} ${usedIn === 1 ? 'recipe' : 'recipes'}`
                              : 'Custom item'
                            : unlocks > 0
                              ? `Unlocks ${unlocks} ${unlocks === 1 ? 'drink' : 'drinks'}`
                              : usedIn > 0
                                ? `In ${usedIn} ${usedIn === 1 ? 'recipe' : 'recipes'}`
                                : 'Not yet used'}
                        </div>
                      </div>
                      <span className="shrink-0">
                        {onShelf ? (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-200">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <X className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                          </span>
                        ) : (
                          <Plus className="h-4 w-4 text-slate-400" aria-hidden="true" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              {hiddenCount > 0 && (
                <button
                  type="button"
                  onClick={() => setShowAllOptions(true)}
                  className="text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Show {hiddenCount} more in {label.toLowerCase()}
                </button>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
