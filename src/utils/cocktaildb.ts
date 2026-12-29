import {GlassType, IngredientDef, MethodType, Recipe, RecipeIngredient} from '../types';
import {slugifyId} from './matcher';
import {parseCocktailDbMeasure} from './parser';

interface CocktailDbDrink {
  idDrink: string;
  strDrink: string;
  strCategory?: string;
  strAlcoholic?: string;
  strGlass?: string;
  strInstructions?: string;
  strDrinkThumb?: string;
  [key: string]: string | null | undefined;
}

export interface CocktailDbPreview {
  recipe: Recipe;
  newIngredients: IngredientDef[];
}

function mapGlass(raw?: string | null): GlassType {
  const g = (raw ?? '').toLowerCase();
  if (g.includes('coupe')) return 'coupe';
  if (g.includes('martini') || g.includes('cocktail glass')) return 'martini';
  if (g.includes('old-fashioned') || g.includes('rocks') || g.includes('whiskey')) return 'rocks';
  if (g.includes('collins')) return 'collins';
  if (g.includes('highball')) return 'highball';
  if (g.includes('flute') || g.includes('champagne')) return 'flute';
  if (g.includes('mug') || g.includes('cup')) return 'mug';
  if (g.includes('hurricane')) return 'hurricane';
  if (g.includes('wine')) return 'wine';
  if (g.includes('shot')) return 'shot';
  if (g.includes('nick')) return 'nick-and-nora';
  return 'rocks';
}

function inferMethod(instructions: string): MethodType {
  const text = instructions.toLowerCase();
  if (text.includes('blend')) return 'Blended';
  if (text.includes('shake')) return 'Shaken';
  if (text.includes('stir')) return 'Stirred';
  return 'Built';
}

function inferBaseSpirit(ingredients: RecipeIngredient[], allIngredients: IngredientDef[]): string {
  const map = new Map(allIngredients.map((i) => [i.id, i]));
  for (const ing of ingredients) {
    const def = map.get(ing.ingredientId);
    if (def?.category === 'spirit') {
      if (def.family === 'gin') return 'Gin';
      if (def.family === 'vodka') return 'Vodka';
      if (def.family === 'rum') return 'Rum';
      if (def.family === 'whiskey') return 'Whiskey';
      if (def.family === 'agave') return def.id === 'mezcal' ? 'Mezcal' : 'Tequila';
      if (def.family === 'brandy') return 'Brandy';
      return def.name;
    }
  }
  return 'Liqueur';
}

export interface CocktailDbSummary {
  idDrink: string;
  strDrink: string;
  strDrinkThumb?: string;
}

function drinkToPreview(drink: CocktailDbDrink, allIngredients: IngredientDef[]): CocktailDbPreview {
  const ingredients: RecipeIngredient[] = [];
  const newIngredients: IngredientDef[] = [];
  const newIds = new Set<string>();

  for (let i = 1; i <= 15; i++) {
    const ingRaw = drink[`strIngredient${i}`];
    const measRaw = drink[`strMeasure${i}`];
    if (!ingRaw || !ingRaw.trim()) continue;

    const parsed = parseCocktailDbMeasure(measRaw, ingRaw, allIngredients);
    let id = parsed.matchedIngredientId;

    if (!id) {
      id = slugifyId(parsed.ingredientName);
      if (!newIds.has(id)) {
        newIds.add(id);
        newIngredients.push({
          id,
          name: parsed.ingredientName,
          category: 'pantry',
          isCustom: true,
        });
      }
    }

    ingredients.push({
      ingredientId: id,
      amount: parsed.amount,
      amountMax: parsed.amountMax ?? undefined,
      unit: parsed.unit,
      optional: parsed.optional || undefined,
      note: parsed.note || undefined,
    });
  }

  const rawInstructions = (drink.strInstructions ?? '').trim();
  const steps = rawInstructions
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 2);

  const baseSpirit = inferBaseSpirit(ingredients, [...allIngredients, ...newIngredients]);

  const recipe: Recipe = {
    id: `cdb-${drink.idDrink}`,
    externalId: drink.idDrink,
    name: drink.strDrink,
    source: 'cocktaildb',
    glass: mapGlass(drink.strGlass),
    method: inferMethod(rawInstructions),
    baseSpirit,
    description: drink.strCategory
      ? `Imported from TheCocktailDB (${drink.strCategory}).`
      : 'Imported from TheCocktailDB.',
    garnish: '',
    ingredients,
    instructions: steps.length > 0 ? steps : ['Combine ingredients and serve as desired.'],
    imageUrl: drink.strDrinkThumb?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };

  return {recipe, newIngredients};
}

export async function searchCocktailDb(
  query: string,
  allIngredients: IngredientDef[]
): Promise<CocktailDbPreview[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const url = `https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${encodeURIComponent(trimmed)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Could not reach TheCocktailDB right now.');
  }

  const data = (await res.json()) as {drinks: CocktailDbDrink[] | string | null};
  if (!Array.isArray(data.drinks) || data.drinks.length === 0) {
    return [];
  }

  return data.drinks.slice(0, 12).map((drink) => drinkToPreview(drink, allIngredients));
}

export async function filterCocktailDbByIngredient(
  ingredient: string
): Promise<CocktailDbSummary[]> {
  const trimmed = ingredient.trim();
  if (!trimmed) return [];

  const url = `https://www.thecocktaildb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(trimmed)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Could not reach TheCocktailDB right now.');
  }

  const rawText = (await res.text()).trim();
  if (!rawText) return [];

  const data = JSON.parse(rawText) as {drinks: CocktailDbDrink[] | string | null};
  if (!Array.isArray(data.drinks) || data.drinks.length === 0) {
    return [];
  }

  return data.drinks
    .filter((d) => d.idDrink && d.strDrink)
    .map((d) => ({
      idDrink: d.idDrink,
      strDrink: d.strDrink,
      strDrinkThumb: d.strDrinkThumb?.trim() || undefined,
    }));
}

export async function lookupCocktailDbById(
  idDrink: string,
  allIngredients: IngredientDef[]
): Promise<CocktailDbPreview | null> {
  const url = `https://www.thecocktaildb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(idDrink)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Could not fetch recipe details from TheCocktailDB.');
  }

  const data = (await res.json()) as {drinks: CocktailDbDrink[] | string | null};
  if (!Array.isArray(data.drinks) || data.drinks.length === 0) {
    return null;
  }

  return drinkToPreview(data.drinks[0], allIngredients);
}
