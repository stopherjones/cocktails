export type IngredientCategory =
  | 'spirit'
  | 'liqueur'
  | 'mixer'
  | 'citrus'
  | 'syrup'
  | 'bitters'
  | 'pantry';

export type SubstituteTier = 'family' | 'swap' | 'citrus';

export type UnitType =
  | 'oz'
  | 'ml'
  | 'cl'
  | 'tsp'
  | 'tbsp'
  | 'barspoon'
  | 'dash'
  | 'splash'
  | 'part'
  | 'cup'
  | 'slice'
  | 'wedge'
  | 'sprig'
  | 'leaf'
  | 'piece'
  | 'drop'
  | 'top'
  | 'rinse'
  | 'whole'
  | '';

export interface IngredientDef {
  id: string;
  name: string;
  category: IngredientCategory;
  family?: string;
  aliases?: string[];
  isCustom?: boolean;
  isStaple?: boolean;
}

export interface SubstituteRule {
  from: string;
  to: string;
  tier: SubstituteTier;
  note?: string;
}

export interface RecipeIngredient {
  ingredientId: string;
  amount: number | null;
  amountMax?: number | null;
  unit: UnitType;
  optional?: boolean;
  note?: string;
}

export type GlassType =
  | 'coupe'
  | 'rocks'
  | 'highball'
  | 'collins'
  | 'martini'
  | 'nick-and-nora'
  | 'flute'
  | 'mug'
  | 'hurricane'
  | 'wine'
  | 'shot';

export type MethodType = 'Shaken' | 'Stirred' | 'Built' | 'Blended';

export interface Recipe {
  id: string;
  name: string;
  source: 'curated' | 'custom' | 'cocktaildb';
  glass: GlassType;
  method: MethodType;
  baseSpirit: string;
  description: string;
  garnish: string;
  ingredients: RecipeIngredient[];
  instructions: string[];
  externalId?: string;
  createdAt?: string;
}

export interface ShoppingItem {
  id: string;
  ingredientId: string;
  note?: string;
  addedAt: string;
}

export interface UserPreferences {
  unit: 'oz' | 'ml';
  allowFamilyMatches: boolean;
  allowCommonSwaps: boolean;
  allowCitrusSwaps: boolean;
}

export interface PersistedState {
  version: 1;
  shelfIds: string[];
  customIngredients: IngredientDef[];
  customRecipes: Recipe[];
  curatedOverrides: Record<string, Recipe>;
  hiddenCuratedIds: string[];
  shoppingList: ShoppingItem[];
  preferences: UserPreferences;
  hasDismissedStarter: boolean;
}

export type MatchStatus = 'exact' | 'family' | 'swap' | 'citrus' | 'missing' | 'optional';

export interface MatchedIngredient {
  item: RecipeIngredient;
  ingredientName: string;
  status: MatchStatus;
  matchedWithId?: string;
  matchedWithName?: string;
  matchNote?: string;
}

export type MatchTier = 'make-now' | 'substitutes' | 'almost' | 'missing';

export interface RecipeMatch {
  recipe: Recipe;
  tier: MatchTier;
  matched: MatchedIngredient[];
  substituted: MatchedIngredient[];
  missingRequired: MatchedIngredient[];
  missingCount: number;
}

export type AppView = 'recipes' | 'shelf' | 'shopping' | 'backup';

export const CATEGORY_LABELS: Record<IngredientCategory, string> = {
  spirit: 'Base Spirits',
  liqueur: 'Liqueurs & Vermouth',
  mixer: 'Mixers & Sodas',
  citrus: 'Citrus & Juices',
  syrup: 'Syrups & Sweeteners',
  bitters: 'Bitters',
  pantry: 'Pantry & Garnish',
};

export const CATEGORY_ORDER: IngredientCategory[] = [
  'spirit',
  'liqueur',
  'citrus',
  'mixer',
  'syrup',
  'bitters',
  'pantry',
];

export const GLASS_LABELS: Record<GlassType, string> = {
  coupe: 'Coupe',
  rocks: 'Rocks',
  highball: 'Highball',
  collins: 'Collins',
  martini: 'Martini',
  'nick-and-nora': 'Nick & Nora',
  flute: 'Flute',
  mug: 'Copper Mug',
  hurricane: 'Hurricane',
  wine: 'Wine Glass',
  shot: 'Shot Glass',
};
