import {CURATED_INGREDIENTS, SUBSTITUTE_RULES} from '../data/ingredients';
import {
  CustomSubstituteRule,
  IngredientDef,
  MatchedIngredient,
  MatchStatus,
  Recipe,
  RecipeMatch,
  UserPreferences,
} from '../types';

export function slugifyId(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `item-${Date.now()}`;
}

export function buildAllIngredients(customIngredients: IngredientDef[]): IngredientDef[] {
  const seen = new Set<string>();
  const merged: IngredientDef[] = [];
  for (const item of CURATED_INGREDIENTS) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  }
  for (const item of customIngredients) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  }
  return merged;
}

export function buildIngredientMap(
  customIngredients: IngredientDef[]
): Record<string, IngredientDef> {
  const map: Record<string, IngredientDef> = {};
  for (const item of buildAllIngredients(customIngredients)) {
    map[item.id] = item;
  }
  return map;
}

function findBestMatch(
  requiredId: string,
  shelfSet: Set<string>,
  ingredientMap: Record<string, IngredientDef>,
  preferences: UserPreferences,
  customSubstitutes: CustomSubstituteRule[]
): {status: MatchStatus; matchedWithId?: string; matchedWithName?: string; matchNote?: string} {
  if (shelfSet.has(requiredId)) {
    return {status: 'exact', matchedWithId: requiredId};
  }

  // 0. User-configured custom substitute rules (highest priority)
  for (const rule of customSubstitutes) {
    if (rule.from === requiredId && shelfSet.has(rule.to)) {
      const sub = ingredientMap[rule.to];
      return {
        status: 'swap',
        matchedWithId: rule.to,
        matchedWithName: sub?.name ?? formatFallbackName(rule.to),
        matchNote: 'custom rule',
      };
    }
    if (rule.bidirectional && rule.to === requiredId && shelfSet.has(rule.from)) {
      const sub = ingredientMap[rule.from];
      return {
        status: 'swap',
        matchedWithId: rule.from,
        matchedWithName: sub?.name ?? formatFallbackName(rule.from),
        matchNote: 'custom rule',
      };
    }
  }

  const requiredDef = ingredientMap[requiredId];

  // 1. Explicit family rules
  if (preferences.allowFamilyMatches) {
    for (const rule of SUBSTITUTE_RULES) {
      if (rule.from === requiredId && rule.tier === 'family' && shelfSet.has(rule.to)) {
        const sub = ingredientMap[rule.to];
        return {
          status: 'family',
          matchedWithId: rule.to,
          matchedWithName: sub?.name ?? rule.to,
          matchNote: rule.note,
        };
      }
    }

    // Automatic same-family fallback (e.g., any gin, any rum, any cola, any whiskey)
    if (requiredDef?.family) {
      for (const shelfId of shelfSet) {
        const shelfDef = ingredientMap[shelfId];
        if (shelfDef && shelfDef.family === requiredDef.family && shelfId !== requiredId) {
          return {
            status: 'family',
            matchedWithId: shelfId,
            matchedWithName: shelfDef.name,
            matchNote: 'same family',
          };
        }
      }
    }
  }

  // 2. Common bar swap rules (e.g., vodka <-> gin, lemonade <-> Sprite/7-Up)
  if (preferences.allowCommonSwaps) {
    for (const rule of SUBSTITUTE_RULES) {
      if (rule.from === requiredId && rule.tier === 'swap' && shelfSet.has(rule.to)) {
        const sub = ingredientMap[rule.to];
        return {
          status: 'swap',
          matchedWithId: rule.to,
          matchedWithName: sub?.name ?? rule.to,
          matchNote: rule.note,
        };
      }
    }
  }

  // 3. Citrus swap rules (toggleable separately)
  if (preferences.allowCitrusSwaps) {
    for (const rule of SUBSTITUTE_RULES) {
      if (rule.from === requiredId && rule.tier === 'citrus' && shelfSet.has(rule.to)) {
        const sub = ingredientMap[rule.to];
        return {
          status: 'citrus',
          matchedWithId: rule.to,
          matchedWithName: sub?.name ?? rule.to,
          matchNote: rule.note,
        };
      }
    }
  }

  return {status: 'missing'};
}

export function matchRecipe(
  recipe: Recipe,
  shelfSet: Set<string>,
  ingredientMap: Record<string, IngredientDef>,
  preferences: UserPreferences,
  customSubstitutes: CustomSubstituteRule[] = []
): RecipeMatch {
  const matched: MatchedIngredient[] = [];
  const substituted: MatchedIngredient[] = [];
  const missingRequired: MatchedIngredient[] = [];

  for (const item of recipe.ingredients) {
    const def = ingredientMap[item.ingredientId];
    const ingredientName = def?.name ?? formatFallbackName(item.ingredientId);
    const result = findBestMatch(
      item.ingredientId,
      shelfSet,
      ingredientMap,
      preferences,
      customSubstitutes
    );

    if (result.status === 'exact') {
      matched.push({item, ingredientName, status: 'exact', matchedWithId: result.matchedWithId});
    } else if (result.status === 'family' || result.status === 'swap' || result.status === 'citrus') {
      const entry: MatchedIngredient = {
        item,
        ingredientName,
        status: result.status,
        matchedWithId: result.matchedWithId,
        matchedWithName: result.matchedWithName,
        matchNote: result.matchNote,
      };
      matched.push(entry);
      substituted.push(entry);
    } else if (item.optional) {
      matched.push({item, ingredientName, status: 'optional'});
    } else {
      const entry: MatchedIngredient = {item, ingredientName, status: 'missing'};
      matched.push(entry);
      missingRequired.push(entry);
    }
  }

  const missingCount = missingRequired.length;
  let tier: RecipeMatch['tier'];
  if (missingCount === 0 && substituted.length === 0) {
    tier = 'make-now';
  } else if (missingCount === 0) {
    tier = 'substitutes';
  } else if (missingCount <= 2) {
    tier = 'almost';
  } else {
    tier = 'missing';
  }

  return {
    recipe,
    tier,
    matched,
    substituted,
    missingRequired,
    missingCount,
  };
}

export function formatFallbackName(id: string): string {
  return id
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function countRecipesUnlockedBy(
  ingredientId: string,
  recipes: Recipe[],
  shelfIds: string[],
  ingredientMap: Record<string, IngredientDef>,
  preferences: UserPreferences,
  customSubstitutes: CustomSubstituteRule[] = []
): number {
  const currentSet = new Set(shelfIds);
  if (currentSet.has(ingredientId)) {
    return 0;
  }
  const withAddedSet = new Set(shelfIds);
  withAddedSet.add(ingredientId);

  let unlocked = 0;
  for (const recipe of recipes) {
    const before = matchRecipe(recipe, currentSet, ingredientMap, preferences, customSubstitutes);
    if (before.missingCount === 0) {
      continue;
    }
    const after = matchRecipe(recipe, withAddedSet, ingredientMap, preferences, customSubstitutes);
    if (after.missingCount === 0) {
      unlocked += 1;
    }
  }
  return unlocked;
}

export function countRecipesUsing(ingredientId: string, recipes: Recipe[]): number {
  let count = 0;
  for (const recipe of recipes) {
    if (recipe.ingredients.some((i) => i.ingredientId === ingredientId)) {
      count += 1;
    }
  }
  return count;
}

export function searchIngredients(
  query: string,
  allIngredients: IngredientDef[],
  excludeIds?: Set<string>,
  limit = 10
): IngredientDef[] {
  const q = query.trim().toLowerCase();
  const pool = excludeIds ? allIngredients.filter((i) => !excludeIds.has(i.id)) : allIngredients;

  if (!q) {
    return pool.slice(0, limit);
  }

  const scored: {item: IngredientDef; score: number}[] = [];
  for (const item of pool) {
    const name = item.name.toLowerCase();
    const aliases = (item.aliases ?? []).map((a) => a.toLowerCase());
    let score = 0;

    if (name === q) {
      score = 100;
    } else if (name.startsWith(q)) {
      score = 80;
    } else if (name.split(/\s+/).some((w) => w.startsWith(q))) {
      score = 65;
    } else if (aliases.some((a) => a === q)) {
      score = 60;
    } else if (aliases.some((a) => a.startsWith(q))) {
      score = 50;
    } else if (name.includes(q)) {
      score = 40;
    } else if (aliases.some((a) => a.includes(q))) {
      score = 30;
    } else if (item.family?.toLowerCase().includes(q)) {
      score = 20;
    }

    if (score > 0) {
      scored.push({item, score});
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
    .slice(0, limit)
    .map((entry) => entry.item);
}

export function getSubstitutesFor(
  ingredientId: string,
  ingredientMap: Record<string, IngredientDef>
): {id: string; name: string; tier: string; note?: string}[] {
  const results = new Map<string, {id: string; name: string; tier: string; note?: string}>();
  const def = ingredientMap[ingredientId];

  for (const rule of SUBSTITUTE_RULES) {
    if (rule.from === ingredientId && ingredientMap[rule.to]) {
      results.set(rule.to, {
        id: rule.to,
        name: ingredientMap[rule.to].name,
        tier: rule.tier,
        note: rule.note,
      });
    }
  }

  if (def?.family) {
    for (const candidate of Object.values(ingredientMap)) {
      if (candidate.id !== ingredientId && candidate.family === def.family && !results.has(candidate.id)) {
        results.set(candidate.id, {
          id: candidate.id,
          name: candidate.name,
          tier: 'family',
          note: 'same family',
        });
      }
    }
  }

  return Array.from(results.values());
}
