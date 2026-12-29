import {Check, Plus, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  IngredientCategory,
  IngredientDef,
  Recipe,
  UserPreferences,
} from '../types';
import {countRecipesUnlockedBy, countRecipesUsing} from '../utils/matcher';
import {IngredientTypeahead} from './IngredientTypeahead';

interface ShelfViewProps {
  allIngredients: IngredientDef[];
  shelfIds: string[];
  recipes: Recipe[];
  preferences: UserPreferences;
  onAddToShelf: (ingredientId: string) => void;
  onRemoveFromShelf: (ingredientId: string) => void;
  onCreateIngredient: (name: string, category: IngredientCategory, addToShelf: boolean) => void;
  onLoadStarterShelf: () => void;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
}

export function ShelfView({
  allIngredients,
  shelfIds,
  recipes,
  preferences,
  onAddToShelf,
  onRemoveFromShelf,
  onCreateIngredient,
  onLoadStarterShelf,
  onUpdatePreferences,
}: ShelfViewProps) {
  const [filterCategory, setFilterCategory] = useState<'all' | IngredientCategory>('all');
  const [showAllOptions, setShowAllOptions] = useState(false);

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
        map[ing.id] = countRecipesUnlockedBy(ing.id, recipes, shelfIds, ingredientMap, preferences);
      }
    }
    return map;
  }, [allIngredients, shelfSet, recipes, shelfIds, ingredientMap, preferences]);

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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            My Shelf
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            <span className="font-mono tabular-nums text-slate-900">{shelfIds.length}</span>{' '}
            {shelfIds.length === 1 ? 'item' : 'items'} saved locally. Add or toggle bottles to update your drink matches immediately.
          </p>
        </div>

        <button
          type="button"
          onClick={onLoadStarterShelf}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 whitespace-nowrap hover:bg-slate-50 transition-colors"
        >
          <Plus className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          Add Starter Essentials
        </button>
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
          onCreateNew={(name) => onCreateIngredient(name, 'pantry', true)}
        />
      </div>

      {/* Matching & Substitute Preferences */}
      <div className="border-y border-slate-200 py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Substitute matching</h2>
            <p className="text-xs text-slate-500">
              Decide how flexible recipe matches should be with what is on your shelf.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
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
        </div>
      </div>

      {/* Category filter row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setFilterCategory('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              filterCategory === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Categories
          </button>
          {CATEGORY_ORDER.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                filterCategory === cat
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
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
