import {CURATED_RECIPES} from '../data/recipes';
import {IngredientDef, PersistedState, Recipe, ShoppingItem} from '../types';

export const STORAGE_KEY = 'shelfbar_v1';

export const DEFAULT_STATE: PersistedState = {
  version: 1,
  shelfIds: [],
  customIngredients: [],
  customRecipes: [],
  curatedOverrides: {},
  hiddenCuratedIds: [],
  shoppingList: [],
  preferences: {
    unit: 'oz',
    allowFamilyMatches: true,
    allowCommonSwaps: true,
    allowCitrusSwaps: false,
  },
  hasDismissedStarter: false,
};

export function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return normalizeState(parsed);
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state: PersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota full or unavailable in private contexts; ignore silently
  }
}

function normalizeState(raw: Partial<PersistedState>): PersistedState {
  return {
    version: 1,
    shelfIds: Array.isArray(raw.shelfIds) ? Array.from(new Set(raw.shelfIds.filter((s) => typeof s === 'string'))) : [],
    customIngredients: Array.isArray(raw.customIngredients) ? raw.customIngredients.filter(isValidIngredient) : [],
    customRecipes: Array.isArray(raw.customRecipes) ? raw.customRecipes.filter(isValidRecipe) : [],
    curatedOverrides:
      raw.curatedOverrides && typeof raw.curatedOverrides === 'object' ? raw.curatedOverrides : {},
    hiddenCuratedIds: Array.isArray(raw.hiddenCuratedIds)
      ? raw.hiddenCuratedIds.filter((s) => typeof s === 'string')
      : [],
    shoppingList: Array.isArray(raw.shoppingList) ? raw.shoppingList.filter(isValidShoppingItem) : [],
    preferences: {
      unit: raw.preferences?.unit === 'ml' ? 'ml' : 'oz',
      allowFamilyMatches: raw.preferences?.allowFamilyMatches ?? true,
      allowCommonSwaps: raw.preferences?.allowCommonSwaps ?? true,
      allowCitrusSwaps: raw.preferences?.allowCitrusSwaps ?? false,
    },
    hasDismissedStarter: Boolean(raw.hasDismissedStarter),
  };
}

function isValidIngredient(item: unknown): item is IngredientDef {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Partial<IngredientDef>;
  return typeof obj.id === 'string' && typeof obj.name === 'string' && typeof obj.category === 'string';
}

function isValidRecipe(item: unknown): item is Recipe {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Partial<Recipe>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.name === 'string' &&
    Array.isArray(obj.ingredients) &&
    Array.isArray(obj.instructions)
  );
}

function isValidShoppingItem(item: unknown): item is ShoppingItem {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Partial<ShoppingItem>;
  return typeof obj.id === 'string' && typeof obj.ingredientId === 'string';
}

export function getActiveRecipes(state: PersistedState): Recipe[] {
  const hidden = new Set(state.hiddenCuratedIds);
  const curated = CURATED_RECIPES.filter((r) => !hidden.has(r.id)).map(
    (r) => state.curatedOverrides[r.id] ?? r
  );
  return [...state.customRecipes, ...curated];
}

export function exportBackupJson(state: PersistedState): void {
  const payload = {
    app: 'Shelfbar',
    exportedAt: new Date().toISOString(),
    data: state,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const dateStr = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `shelfbar-backup-${dateStr}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface BackupValidationResult {
  ok: boolean;
  error?: string;
  state?: PersistedState;
  exportedAt?: string;
}

export function parseBackupFile(rawText: string): BackupValidationResult {
  let json: unknown;
  try {
    json = JSON.parse(rawText);
  } catch {
    return {ok: false, error: 'That file is not valid JSON.'};
  }

  if (!json || typeof json !== 'object') {
    return {ok: false, error: 'Backup file format is unrecognized.'};
  }

  const envelope = json as {app?: string; exportedAt?: string; data?: unknown};
  const candidate = envelope.data && typeof envelope.data === 'object' ? envelope.data : json;

  const obj = candidate as Partial<PersistedState>;
  if (!Array.isArray(obj.shelfIds) && !Array.isArray(obj.customRecipes) && !Array.isArray(obj.shoppingList)) {
    return {
      ok: false,
      error: 'File does not look like a Shelfbar backup (missing shelf, recipe, or shopping data).',
    };
  }

  return {
    ok: true,
    state: normalizeState(obj),
    exportedAt: typeof envelope.exportedAt === 'string' ? envelope.exportedAt : undefined,
  };
}

export function mergeStates(current: PersistedState, incoming: PersistedState): PersistedState {
  const shelfIds = Array.from(new Set([...current.shelfIds, ...incoming.shelfIds]));

  const customIngMap = new Map<string, IngredientDef>();
  for (const ing of current.customIngredients) customIngMap.set(ing.id, ing);
  for (const ing of incoming.customIngredients) customIngMap.set(ing.id, ing);

  const customRecMap = new Map<string, Recipe>();
  for (const rec of current.customRecipes) customRecMap.set(rec.id, rec);
  for (const rec of incoming.customRecipes) customRecMap.set(rec.id, rec);

  const shoppingMap = new Map<string, ShoppingItem>();
  for (const item of current.shoppingList) shoppingMap.set(item.ingredientId, item);
  for (const item of incoming.shoppingList) {
    if (!shelfIds.includes(item.ingredientId) && !shoppingMap.has(item.ingredientId)) {
      shoppingMap.set(item.ingredientId, item);
    }
  }

  return {
    version: 1,
    shelfIds,
    customIngredients: Array.from(customIngMap.values()),
    customRecipes: Array.from(customRecMap.values()),
    curatedOverrides: {...current.curatedOverrides, ...incoming.curatedOverrides},
    hiddenCuratedIds: Array.from(new Set([...current.hiddenCuratedIds, ...incoming.hiddenCuratedIds])),
    shoppingList: Array.from(shoppingMap.values()),
    preferences: current.preferences,
    hasDismissedStarter: current.hasDismissedStarter || incoming.hasDismissedStarter,
  };
}
