import {Plus} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {AddRecipeModal} from './components/AddRecipeModal';
import {BackupView} from './components/BackupView';
import {RecipeDetailDrawer} from './components/RecipeDetailDrawer';
import {RecipesView} from './components/RecipesView';
import {ShelfView} from './components/ShelfView';
import {
  AppView,
  CustomSubstituteRule,
  IngredientCategory,
  IngredientDef,
  PersistedState,
  Recipe,
  UserPreferences,
} from './types';
import {buildAllIngredients, buildIngredientMap, matchRecipe, slugifyId} from './utils/matcher';
import {
  DEFAULT_STATE,
  getActiveRecipes,
  loadState,
  mergeStates,
  saveState,
} from './utils/storage';

interface ToastState {
  message: string;
  undo?: () => void;
}

const NAV_ITEMS: {id: AppView; label: string}[] = [
  {id: 'recipes', label: 'Recipes'},
  {id: 'shelf', label: 'My Shelf'},
  {id: 'backup', label: 'Backup'},
];

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [view, setView] = useState<AppView>('recipes');
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  function showToast(message: string, undo?: () => void) {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({message, undo});
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, undo ? 4200 : 2800);
  }

  const allIngredients = useMemo(
    () => buildAllIngredients(state.customIngredients),
    [state.customIngredients]
  );

  const ingredientMap = useMemo(
    () => buildIngredientMap(state.customIngredients),
    [state.customIngredients]
  );

  const recipes = useMemo(() => getActiveRecipes(state), [state]);
  const shelfSet = useMemo(() => new Set(state.shelfIds), [state.shelfIds]);

  const recipeMatches = useMemo(
    () =>
      recipes.map((r) =>
        matchRecipe(r, shelfSet, ingredientMap, state.preferences, state.customSubstitutes)
      ),
    [recipes, shelfSet, ingredientMap, state.preferences, state.customSubstitutes]
  );

  const selectedMatch = useMemo(
    () =>
      selectedRecipeId
        ? recipeMatches.find((m) => m.recipe.id === selectedRecipeId) ?? null
        : null,
    [recipeMatches, selectedRecipeId]
  );

  function addToShelf(ingredientId: string) {
    if (shelfSet.has(ingredientId)) return;
    const prevShelf = state.shelfIds;
    const name = ingredientMap[ingredientId]?.name ?? ingredientId;
    setState((s) => ({
      ...s,
      shelfIds: s.shelfIds.includes(ingredientId) ? s.shelfIds : [...s.shelfIds, ingredientId],
    }));
    showToast(`Added ${name} to your shelf`, () => {
      setState((s) => ({...s, shelfIds: prevShelf}));
    });
  }

  function removeFromShelf(ingredientId: string) {
    const prevShelf = state.shelfIds;
    const name = ingredientMap[ingredientId]?.name ?? ingredientId;
    setState((s) => ({
      ...s,
      shelfIds: s.shelfIds.filter((id) => id !== ingredientId),
    }));
    showToast(`Removed ${name} from your shelf`, () => {
      setState((s) => ({...s, shelfIds: prevShelf}));
    });
  }

  function createCustomIngredient(name: string, category: IngredientCategory) {
    const id = slugifyId(name);
    const exists = Boolean(ingredientMap[id]);
    const newDef: IngredientDef = {
      id,
      name: name.trim(),
      category,
      isCustom: true,
    };
    setState((s) => ({
      ...s,
      customIngredients: exists ? s.customIngredients : [...s.customIngredients, newDef],
      shelfIds: s.shelfIds.includes(id) ? s.shelfIds : [...s.shelfIds, id],
    }));
    showToast(`Created "${name.trim()}" and added to your shelf`);
  }

  function handleAddSubstitute(fromId: string, toId: string, bidirectional: boolean) {
    const rule: CustomSubstituteRule = {
      id: `sub-${fromId}-${toId}-${Date.now().toString(36)}`,
      from: fromId,
      to: toId,
      bidirectional,
    };
    const fromName = ingredientMap[fromId]?.name ?? fromId;
    const toName = ingredientMap[toId]?.name ?? toId;
    setState((s) => ({
      ...s,
      customSubstitutes: [...s.customSubstitutes, rule],
    }));
    showToast(
      bidirectional
        ? `Added swap: ${fromName} ↔ ${toName}`
        : `Added swap: ${fromName} → ${toName}`
    );
  }

  function handleRemoveSubstitute(ruleId: string) {
    const prevRules = state.customSubstitutes;
    setState((s) => ({
      ...s,
      customSubstitutes: s.customSubstitutes.filter((r) => r.id !== ruleId),
    }));
    showToast('Removed substitute rule', () => {
      setState((s) => ({...s, customSubstitutes: prevRules}));
    });
  }

  function handleUpdatePreferences(patch: Partial<UserPreferences>) {
    setState((s) => ({
      ...s,
      preferences: {...s.preferences, ...patch},
    }));
  }

  function handleSaveRecipe(
    recipe: Recipe,
    newIngredients: IngredientDef[],
    isCuratedOverride: boolean
  ) {
    setState((s) => {
      const existingIds = new Set(s.customIngredients.map((i) => i.id));
      const addedIngredients = newIngredients.filter((i) => !existingIds.has(i.id));

      if (isCuratedOverride) {
        return {
          ...s,
          customIngredients: [...s.customIngredients, ...addedIngredients],
          curatedOverrides: {...s.curatedOverrides, [recipe.id]: recipe},
        };
      }

      const existingIdx = s.customRecipes.findIndex((r) => r.id === recipe.id);
      const nextCustom =
        existingIdx >= 0
          ? s.customRecipes.map((r, i) => (i === existingIdx ? recipe : r))
          : [recipe, ...s.customRecipes];

      return {
        ...s,
        customIngredients: [...s.customIngredients, ...addedIngredients],
        customRecipes: nextCustom,
      };
    });

    showToast(
      recipe.source === 'cocktaildb'
        ? `Imported ${recipe.name}`
        : `Saved ${recipe.name}`
    );
  }

  function handleDuplicateRecipe(recipe: Recipe) {
    const copy: Recipe = {
      ...recipe,
      id: `custom-${slugifyId(recipe.name)}-${Date.now().toString(36)}`,
      name: `${recipe.name} (Copy)`,
      source: 'custom',
      createdAt: new Date().toISOString(),
    };
    setState((s) => ({
      ...s,
      customRecipes: [copy, ...s.customRecipes],
    }));
    setSelectedRecipeId(copy.id);
    setEditingRecipe(copy);
    setModalOpen(true);
    showToast(`Duplicated ${recipe.name}`);
  }

  function handleDeleteRecipe(recipe: Recipe) {
    if (recipe.source === 'curated') {
      setState((s) => ({
        ...s,
        hiddenCuratedIds: Array.from(new Set([...s.hiddenCuratedIds, recipe.id])),
      }));
      showToast(`Hid ${recipe.name}`);
    } else {
      setState((s) => ({
        ...s,
        customRecipes: s.customRecipes.filter((r) => r.id !== recipe.id),
      }));
      showToast(`Deleted ${recipe.name}`);
    }
    setSelectedRecipeId(null);
  }

  return (
    <div className="shelfbar-shell flex min-h-screen flex-col bg-white text-slate-900">
      {/* Strict 3-zone top bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => setView('recipes')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Shelfbar
          </button>

          <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-slate-900' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-slate-900"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => {
              setEditingRecipe(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 hover:bg-slate-800 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Recipe
          </button>
        </div>

        {/* Mobile single-line nav strip */}
        <nav
          className="flex md:hidden flex-wrap items-center gap-1.5 border-t border-slate-100 px-3 py-1.5"
          aria-label="Mobile navigation"
        >
          {NAV_ITEMS.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {view === 'recipes' && (
          <RecipesView
            matches={recipeMatches}
            ingredientMap={ingredientMap}
            shelfCount={state.shelfIds.length}
            preferences={state.preferences}
            onSelectRecipe={setSelectedRecipeId}
            onToggleUnit={(unit) => handleUpdatePreferences({unit})}
            onGoToShelf={() => setView('shelf')}
          />
        )}

        {view === 'shelf' && (
          <ShelfView
            allIngredients={allIngredients}
            shelfIds={state.shelfIds}
            recipes={recipes}
            preferences={state.preferences}
            customSubstitutes={state.customSubstitutes}
            onAddToShelf={addToShelf}
            onRemoveFromShelf={removeFromShelf}
            onCreateIngredient={createCustomIngredient}
            onAddSubstitute={handleAddSubstitute}
            onRemoveSubstitute={handleRemoveSubstitute}
            onUpdatePreferences={handleUpdatePreferences}
          />
        )}

        {view === 'backup' && (
          <BackupView
            state={state}
            totalRecipes={recipes.length}
            onImportMerge={(incoming) => {
              setState((s) => mergeStates(s, incoming));
              showToast('Backup merged successfully');
            }}
            onImportReplace={(incoming) => {
              setState(incoming);
              showToast('Backup restored successfully');
            }}
            onResetAll={() => {
              setState(DEFAULT_STATE);
              showToast('All local data reset');
            }}
          />
        )}
      </main>

      {/* Quiet minimal footer */}
      <footer className="border-t border-slate-100 py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
          <span>Shelfbar · Saved locally in your browser.</span>
          <button
            type="button"
            onClick={() => setView('backup')}
            className="text-slate-600 underline underline-offset-2 hover:text-slate-900"
          >
            Export or restore backup
          </button>
        </div>
      </footer>

      {/* Recipe Detail Drawer */}
      <RecipeDetailDrawer
        match={selectedMatch}
        ingredientMap={ingredientMap}
        preferences={state.preferences}
        onClose={() => setSelectedRecipeId(null)}
        onToggleUnit={(unit) => handleUpdatePreferences({unit})}
        onAddToShelf={addToShelf}
        onEdit={(recipe) => {
          setEditingRecipe(recipe);
          setModalOpen(true);
        }}
        onDuplicate={handleDuplicateRecipe}
        onDelete={handleDeleteRecipe}
      />

      {/* Add / Edit / Parse / CocktailDB Modal */}
      <AddRecipeModal
        open={modalOpen}
        editingRecipe={editingRecipe}
        allIngredients={allIngredients}
        shelfIds={state.shelfIds}
        preferences={state.preferences}
        onClose={() => {
          setModalOpen(false);
          setEditingRecipe(null);
        }}
        onSaveRecipe={handleSaveRecipe}
      />

      {/* Lightweight Undoable Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-fade-up fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-lg bg-slate-900 px-4 py-2.5 text-sm text-white shadow-lg"
        >
          <span className="whitespace-nowrap">{toast.message}</span>
          {toast.undo && (
            <button
              type="button"
              onClick={() => {
                toast.undo?.();
                setToast(null);
              }}
              className="font-medium text-slate-300 underline underline-offset-2 hover:text-white whitespace-nowrap"
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
