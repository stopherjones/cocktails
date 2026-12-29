import {Check, Copy, Minus, Pencil, Plus, Trash2, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {GLASS_LABELS, Recipe, RecipeMatch, UserPreferences} from '../types';
import {formatMeasurement} from '../utils/units';
import {GlassIcon} from './GlassIcon';

interface RecipeDetailDrawerProps {
  match: RecipeMatch | null;
  preferences: UserPreferences;
  shoppingIds: Set<string>;
  onClose: () => void;
  onToggleUnit: (unit: 'oz' | 'ml') => void;
  onAddToShelf: (ingredientId: string) => void;
  onAddToShopping: (ingredientId: string) => void;
  onAddAllMissingToShopping: (ingredientIds: string[]) => void;
  onEdit: (recipe: Recipe) => void;
  onDuplicate: (recipe: Recipe) => void;
  onDelete: (recipe: Recipe) => void;
}

export function RecipeDetailDrawer({
  match,
  preferences,
  shoppingIds,
  onClose,
  onToggleUnit,
  onAddToShelf,
  onAddToShopping,
  onAddAllMissingToShopping,
  onEdit,
  onDuplicate,
  onDelete,
}: RecipeDetailDrawerProps) {
  const [servings, setServings] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setServings(1);
    setConfirmDelete(false);
  }, [match?.recipe.id]);

  useEffect(() => {
    if (!match) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [match, onClose]);

  if (!match) return null;

  const {recipe, tier, matched, missingRequired, substituted} = match;
  const unboughtMissing = missingRequired.filter((m) => !shoppingIds.has(m.item.ingredientId));

  let statusText = 'Ready to make';
  let statusClass = 'text-emerald-700';
  if (tier === 'substitutes') {
    statusText = `Makeable with ${substituted.length} ${substituted.length === 1 ? 'substitute' : 'substitutes'}`;
    statusClass = 'text-amber-700';
  } else if (tier === 'almost' || tier === 'missing') {
    statusText = `Missing ${missingRequired.length} required ${missingRequired.length === 1 ? 'ingredient' : 'ingredients'}`;
    statusClass = 'text-slate-700';
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={recipe.name}>
      <div
        className="fixed inset-0 bg-slate-950/30 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="animate-drawer-in relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600">
              <GlassIcon glass={recipe.glass} className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-semibold tracking-tight text-slate-900">
                {recipe.name}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {recipe.baseSpirit}
                <span aria-hidden="true"> · </span>
                {GLASS_LABELS[recipe.glass]}
                <span aria-hidden="true"> · </span>
                {recipe.method}
                <span aria-hidden="true"> · </span>
                <span className={`font-medium ${statusClass}`}>{statusText}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close recipe"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-900 transition-colors shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {recipe.description && (
            <p className="text-sm leading-relaxed text-slate-600">{recipe.description}</p>
          )}

          {/* Scaler & Unit controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-600">Servings</span>
              <div className="inline-flex items-center rounded-md border border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.max(1, s - 1))}
                  aria-label="Decrease servings"
                  className="p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40"
                  disabled={servings <= 1}
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[2.25rem] text-center font-mono text-xs font-medium tabular-nums text-slate-900">
                  {servings}×
                </span>
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.min(12, s + 1))}
                  aria-label="Increase servings"
                  className="p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40"
                  disabled={servings >= 12}
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="hidden sm:flex items-center gap-1 ml-1">
                {[1, 2, 4].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setServings(preset)}
                    className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                      servings === preset
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-500 hover:bg-slate-200 hover:text-slate-900'
                    }`}
                  >
                    {preset}×
                  </button>
                ))}
              </div>
            </div>

            <div className="inline-flex items-center rounded-md bg-slate-200/70 p-0.5">
              <button
                type="button"
                onClick={() => onToggleUnit('oz')}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  preferences.unit === 'oz'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                oz
              </button>
              <button
                type="button"
                onClick={() => onToggleUnit('ml')}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  preferences.unit === 'ml'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ml
              </button>
            </div>
          </div>

          {/* Ingredients section */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">Ingredients</h3>
              {unboughtMissing.length > 1 && (
                <button
                  type="button"
                  onClick={() => onAddAllMissingToShopping(unboughtMissing.map((m) => m.item.ingredientId))}
                  className="text-xs font-medium text-slate-700 underline underline-offset-2 hover:text-slate-900"
                >
                  Add all {unboughtMissing.length} missing to list
                </button>
              )}
            </div>

            <ul className="divide-y divide-slate-100 border-y border-slate-200">
              {matched.map((entry, idx) => {
                const amountLabel = formatMeasurement(
                  entry.item.amount,
                  entry.item.amountMax,
                  entry.item.unit,
                  preferences.unit,
                  servings
                );
                const onList = shoppingIds.has(entry.item.ingredientId);
                const isSub =
                  entry.status === 'family' || entry.status === 'swap' || entry.status === 'citrus';

                return (
                  <li
                    key={`${entry.item.ingredientId}-${idx}`}
                    className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span className="w-20 shrink-0 font-mono text-xs tabular-nums text-slate-600">
                        {amountLabel || '—'}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900">
                          {entry.ingredientName}
                          {entry.item.note && (
                            <span className="ml-1.5 font-normal text-slate-500">
                              ({entry.item.note})
                            </span>
                          )}
                        </div>
                        {entry.status === 'exact' && (
                          <div className="text-xs text-emerald-700">On your shelf</div>
                        )}
                        {isSub && (
                          <div className="text-xs text-amber-700">
                            Using {entry.matchedWithName}
                            {entry.matchNote ? ` (${entry.matchNote})` : ''}
                          </div>
                        )}
                        {entry.status === 'optional' && (
                          <div className="text-xs text-slate-400">Optional · not on shelf</div>
                        )}
                        {entry.status === 'missing' && (
                          <div className="text-xs text-slate-500">Not on shelf</div>
                        )}
                      </div>
                    </div>

                    {(entry.status === 'missing' || entry.status === 'optional') && (
                      <div className="flex items-center gap-1.5 pl-23 sm:pl-0 shrink-0">
                        <button
                          type="button"
                          onClick={() => onAddToShelf(entry.item.ingredientId)}
                          className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 whitespace-nowrap hover:border-slate-400 hover:bg-slate-50 transition-colors"
                        >
                          + Shelf
                        </button>
                        {onList ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs text-emerald-700 whitespace-nowrap">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            On list
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onAddToShopping(entry.item.ingredientId)}
                            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 whitespace-nowrap hover:border-slate-400 hover:bg-slate-50 transition-colors"
                          >
                            + List
                          </button>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Instructions */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Preparation</h3>
            <ol className="space-y-2.5 text-sm leading-relaxed text-slate-700">
              {recipe.instructions.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="font-mono text-xs tabular-nums text-slate-400 mt-0.5 shrink-0">
                    {i + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>

          {recipe.garnish && (
            <section className="border-t border-slate-100 pt-4">
              <div className="text-xs font-medium text-slate-500">Garnish</div>
              <div className="mt-1 text-sm text-slate-800">{recipe.garnish}</div>
            </section>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(recipe)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDuplicate(recipe)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Duplicate
            </button>
          </div>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-red-50 hover:text-red-700 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {recipe.source === 'curated' ? 'Hide' : 'Delete'}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onDelete(recipe)}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
              >
                Confirm {recipe.source === 'curated' ? 'Hide' : 'Delete'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-2 py-1.5 text-xs text-slate-500 hover:text-slate-900"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
