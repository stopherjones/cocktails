import {ArrowRight, Plus, ShoppingBag, Trash2} from 'lucide-react';
import {useMemo} from 'react';
import {
  CATEGORY_LABELS,
  IngredientCategory,
  IngredientDef,
  Recipe,
  ShoppingItem,
  UserPreferences,
} from '../types';
import {countRecipesUnlockedBy} from '../utils/matcher';
import {IngredientTypeahead} from './IngredientTypeahead';

interface ShoppingListViewProps {
  allIngredients: IngredientDef[];
  shelfIds: string[];
  shoppingList: ShoppingItem[];
  recipes: Recipe[];
  preferences: UserPreferences;
  onAddToShopping: (ingredientId: string) => void;
  onRemoveFromShopping: (ingredientId: string) => void;
  onMoveToShelf: (ingredientId: string) => void;
  onCreateAndAddToShopping: (name: string, category: IngredientCategory) => void;
  onAddToShelf: (ingredientId: string) => void;
}

export function ShoppingListView({
  allIngredients,
  shelfIds,
  shoppingList,
  recipes,
  preferences,
  onAddToShopping,
  onRemoveFromShopping,
  onMoveToShelf,
  onCreateAndAddToShopping,
  onAddToShelf,
}: ShoppingListViewProps) {
  const ingredientMap = useMemo(
    () => Object.fromEntries(allIngredients.map((i) => [i.id, i])),
    [allIngredients]
  );

  const shoppingSet = useMemo(
    () => new Set(shoppingList.map((item) => item.ingredientId)),
    [shoppingList]
  );
  const shelfSet = useMemo(() => new Set(shelfIds), [shelfIds]);

  const enrichedList = useMemo(() => {
    return shoppingList
      .map((item) => {
        const def = ingredientMap[item.ingredientId];
        const unlocks = countRecipesUnlockedBy(
          item.ingredientId,
          recipes,
          shelfIds,
          ingredientMap,
          preferences
        );
        return {
          item,
          name: def?.name ?? item.ingredientId,
          categoryLabel: def ? CATEGORY_LABELS[def.category] : 'Custom',
          unlocks,
          alreadyOnShelf: shelfSet.has(item.ingredientId),
        };
      })
      .sort((a, b) => b.unlocks - a.unlocks || a.name.localeCompare(b.name));
  }, [shoppingList, ingredientMap, recipes, shelfIds, preferences, shelfSet]);

  const suggestions = useMemo(() => {
    return allIngredients
      .filter((ing) => !shelfSet.has(ing.id) && !shoppingSet.has(ing.id))
      .map((ing) => ({
        ingredient: ing,
        unlocks: countRecipesUnlockedBy(ing.id, recipes, shelfIds, ingredientMap, preferences),
      }))
      .filter((entry) => entry.unlocks > 0)
      .sort((a, b) => b.unlocks - a.unlocks || a.ingredient.name.localeCompare(b.ingredient.name))
      .slice(0, 6);
  }, [allIngredients, shelfSet, shoppingSet, recipes, shelfIds, ingredientMap, preferences]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          Shopping List
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Keep track of what to pick up next. Moving a bought item straight onto your shelf updates your makeable cocktails immediately.
        </p>
      </div>

      {/* Add item input */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
        <label className="mb-2 block text-xs font-medium text-slate-700">
          Add an ingredient to buy
        </label>
        <IngredientTypeahead
          allIngredients={allIngredients}
          excludeIds={new Set([...shoppingSet])}
          placeholder="Search ingredient to add to your shopping list..."
          onSelect={(item) => onAddToShopping(item.id)}
          onCreateNew={(name) => onCreateAndAddToShopping(name, 'pantry')}
        />
      </div>

      {/* Active shopping list */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between border-b border-slate-200 pb-2">
          <h2 className="text-sm font-semibold text-slate-900">To Buy</h2>
          <span className="font-mono text-xs tabular-nums text-slate-500">
            {enrichedList.length} {enrichedList.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {enrichedList.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
            <ShoppingBag className="mx-auto h-6 w-6 text-slate-300" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-slate-900">Your shopping list is empty</p>
            <p className="mt-1 text-sm text-slate-500">
              Add missing items directly from any cocktail recipe or choose a high-impact bottle below.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {enrichedList.map(({item, name, categoryLabel, unlocks, alreadyOnShelf}) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900">{name}</div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {categoryLabel}
                    {alreadyOnShelf ? (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="text-emerald-700">Already on shelf</span>
                      </>
                    ) : unlocks > 0 ? (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="font-medium text-slate-700">
                          Unlocks {unlocks} {unlocks === 1 ? 'new drink' : 'new drinks'}
                        </span>
                      </>
                    ) : null}
                    {item.note && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span>{item.note}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onMoveToShelf(item.ingredientId)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white whitespace-nowrap hover:bg-slate-800 transition-colors"
                  >
                    <span>Bought</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Shelf</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveFromShopping(item.ingredientId)}
                    aria-label={`Remove ${name} from shopping list`}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Suggestions ranked by drinks unlocked */}
      {suggestions.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-baseline justify-between border-b border-slate-200 pb-2">
            <h2 className="text-sm font-semibold text-slate-900">Best Next Additions</h2>
            <span className="text-xs text-slate-500">Ranked by new drinks unlocked</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {suggestions.map(({ingredient, unlocks}) => (
              <div
                key={ingredient.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900">{ingredient.name}</div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {CATEGORY_LABELS[ingredient.category]}
                    <span aria-hidden="true"> · </span>
                    <span className="font-medium text-emerald-700">
                      Unlocks {unlocks} {unlocks === 1 ? 'drink' : 'drinks'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onAddToShopping(ingredient.id)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 whitespace-nowrap hover:bg-slate-50 transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add to List
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddToShelf(ingredient.id)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 whitespace-nowrap hover:bg-slate-50 hover:text-slate-900 transition-colors"
                  >
                    Have it
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
