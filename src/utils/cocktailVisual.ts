import {IngredientDef, Recipe, RecipeIngredient, UnitType} from '../types';

export interface ColorSpec {
  hex: string;
  /** Higher weight means stronger pigment even in small volumes (e.g., Campari, cassis, grenadine). */
  strength: number;
}

export type GarnishKind =
  | 'lime-wheel'
  | 'lemon-wheel'
  | 'orange-slice'
  | 'grapefruit-wedge'
  | 'lime-wedge'
  | 'lemon-wedge'
  | 'lemon-twist'
  | 'orange-peel'
  | 'cherry'
  | 'olives'
  | 'mint'
  | 'pineapple'
  | 'cucumber'
  | 'salt-rim'
  | 'coffee-beans'
  | 'none';

export interface RecipeVisual {
  liquidHex: string;
  liquidHighlightHex: string;
  garnish: GarnishKind;
  hasSaltRim: boolean;
}

// Flat, editorial beverage palette tailored to Shelfbar's Cream / Forest theme
const INGREDIENT_COLORS: Record<string, ColorSpec> = {
  // Base spirits
  gin: {hex: '#dce5e1', strength: 0.35},
  vodka: {hex: '#e4ebe8', strength: 0.25},
  'white-rum': {hex: '#e6e8e0', strength: 0.3},
  'gold-rum': {hex: '#cf8e3a', strength: 0.9},
  'dark-rum': {hex: '#6d361b', strength: 1.5},
  'spiced-rum': {hex: '#8f4722', strength: 1.35},
  bourbon: {hex: '#b86220', strength: 1.25},
  'rye-whiskey': {hex: '#a8521c', strength: 1.3},
  scotch: {hex: '#c4832c', strength: 1.15},
  'irish-whiskey': {hex: '#c88c38', strength: 1.1},
  tequila: {hex: '#e7e9dc', strength: 0.3},
  'reposado-tequila': {hex: '#d6a44b', strength: 0.85},
  mezcal: {hex: '#e2e5da', strength: 0.35},
  brandy: {hex: '#9d4c1c', strength: 1.35},
  cachaca: {hex: '#e3e7dc', strength: 0.3},

  // Liqueurs & fortified wines
  'triple-sec': {hex: '#e9dfc4', strength: 0.35},
  cointreau: {hex: '#e9e2ce', strength: 0.35},
  'sweet-vermouth': {hex: '#7d2624', strength: 1.55},
  'dry-vermouth': {hex: '#e1dbb5', strength: 0.45},
  campari: {hex: '#c4322b', strength: 2.3},
  aperol: {hex: '#e66c2c', strength: 1.85},
  'coffee-liqueur': {hex: '#422014', strength: 2.1},
  amaretto: {hex: '#a85826', strength: 1.2},
  'maraschino-liqueur': {hex: '#e6e5de', strength: 0.3},
  'elderflower-liqueur': {hex: '#e4d89e', strength: 0.45},
  'green-chartreuse': {hex: '#8ea33b', strength: 1.65},
  benedictine: {hex: '#b57c29', strength: 1.15},
  'creme-de-cassis': {hex: '#731d47', strength: 4.5},
  'creme-de-violette': {hex: '#8970cf', strength: 5.0},
  'blue-curacao': {hex: '#2b86b5', strength: 2.4},
  'peach-schnapps': {hex: '#e8b36b', strength: 0.8},
  'lillet-blanc': {hex: '#e6d38a', strength: 0.6},
  drambuie: {hex: '#b97726', strength: 1.2},
  'irish-cream': {hex: '#ccb08e', strength: 1.5},
  absinthe: {hex: '#a7bf6f', strength: 1.2},
  galliano: {hex: '#e8ca46', strength: 1.85},
  advocaat: {hex: '#ebd25b', strength: 1.9},
  limoncello: {hex: '#ebd956', strength: 1.65},
  'rhubarb-liqueur': {hex: '#d96c6b', strength: 1.5},
  ouzo: {hex: '#dfe6e4', strength: 0.4},
  'sloe-liqueur': {hex: '#7a223b', strength: 2.2},
  'kumquat-liqueur': {hex: '#e2882f', strength: 1.5},
  'raspberry-liqueur': {hex: '#a82b47', strength: 2.2},
  port: {hex: '#641c2c', strength: 2.2},
  'dry-sherry': {hex: '#d4b55f', strength: 0.9},
  'px-sherry': {hex: '#4f2718', strength: 2.0},

  // Citrus & juices
  'lime-juice': {hex: '#c7d683', strength: 0.75},
  'lemon-juice': {hex: '#ecd879', strength: 0.75},
  'orange-juice': {hex: '#e89d2e', strength: 1.55},
  'grapefruit-juice': {hex: '#e38d7c', strength: 1.4},
  'pineapple-juice': {hex: '#e6c24a', strength: 1.3},
  'cranberry-juice': {hex: '#b52f3d', strength: 2.0},
  'tomato-juice': {hex: '#b83c2d', strength: 2.3},
  'peach-puree': {hex: '#e59d63', strength: 1.6},

  // Mixers & sodas
  'club-soda': {hex: '#dde7e3', strength: 0.35},
  'tonic-water': {hex: '#dfe8e5', strength: 0.35},
  'ginger-beer': {hex: '#d9b56e', strength: 0.75},
  'ginger-ale': {hex: '#d9b468', strength: 0.75},
  cola: {hex: '#4a2417', strength: 2.1},
  'lemon-lime-soda': {hex: '#dce5cd', strength: 0.35},
  lemonade: {hex: '#ede08c', strength: 0.75},
  'grapefruit-soda': {hex: '#e69b88', strength: 1.1},
  prosecco: {hex: '#ebd999', strength: 0.6},
  'coconut-cream': {hex: '#f0eadb', strength: 1.75},
  espresso: {hex: '#361c12', strength: 2.6},
  'heavy-cream': {hex: '#f5efe0', strength: 2.1},

  // Syrups & sweeteners
  'simple-syrup': {hex: '#e7e4d3', strength: 0.2},
  'demerara-syrup': {hex: '#b97b35', strength: 0.7},
  'honey-syrup': {hex: '#d89b32', strength: 0.9},
  'agave-syrup': {hex: '#cf933c', strength: 0.75},
  'maple-syrup': {hex: '#8f4a1e', strength: 1.3},
  grenadine: {hex: '#cc2938', strength: 4.8},
  sugar: {hex: '#ebe6d6', strength: 0.1},

  // Bitters
  'angostura-bitters': {hex: '#7c2b1c', strength: 1.4},
  'orange-bitters': {hex: '#c46f24', strength: 0.9},
  'peychauds-bitters': {hex: '#a82a33', strength: 1.5},

  // Non-liquid / garnish items (ignored during color mixing)
  mint: {hex: '#5d8f5f', strength: 0},
  'egg-white': {hex: '#f2efe6', strength: 0.25},
  salt: {hex: '#f2efe6', strength: 0},
  worcestershire: {hex: '#462619', strength: 0.8},
  'hot-sauce': {hex: '#bf3222', strength: 1.2},
  'black-pepper': {hex: '#3b3730', strength: 0},
  cucumber: {hex: '#92b884', strength: 0},
  olives: {hex: '#89945a', strength: 0.5},
  'cocktail-cherry': {hex: '#8e222a', strength: 0},
  'hot-water': {hex: '#dfe8e5', strength: 0.2},
  nutmeg: {hex: '#8a5a36', strength: 0},
  orgeat: {hex: '#e8dcc2', strength: 0.75},
};

const KEYWORD_FALLBACKS: [string, ColorSpec][] = [
  ['cassis', {hex: '#5d1f3e', strength: 2.4}],
  ['blackberry', {hex: '#5a2244', strength: 2.2}],
  ['raspberry', {hex: '#ad2d48', strength: 2.1}],
  ['strawberry', {hex: '#c93c46', strength: 2.0}],
  ['cranberry', {hex: '#b52f3d', strength: 2.0}],
  ['cherry', {hex: '#9e2431', strength: 1.9}],
  ['hibiscus', {hex: '#b82d46', strength: 2.0}],
  ['grenadine', {hex: '#c42b38', strength: 2.5}],
  ['campari', {hex: '#c4322b', strength: 2.2}],
  ['aperol', {hex: '#e66c2c', strength: 1.8}],
  ['tomato', {hex: '#b83c2d', strength: 2.2}],
  ['orange', {hex: '#e5922d', strength: 1.4}],
  ['pineapple', {hex: '#e6c24a', strength: 1.2}],
  ['passion', {hex: '#e69b2c', strength: 1.5}],
  ['mango', {hex: '#e89d32', strength: 1.5}],
  ['peach', {hex: '#e59d63', strength: 1.4}],
  ['grapefruit', {hex: '#e38d7c', strength: 1.3}],
  ['lemon', {hex: '#ecd879', strength: 0.8}],
  ['lime', {hex: '#c7d683', strength: 0.8}],
  ['blue', {hex: '#2b86b5', strength: 2.2}],
  ['violet', {hex: '#8d78b5', strength: 2.2}],
  ['lavender', {hex: '#9b88bd', strength: 1.8}],
  ['matcha', {hex: '#6d9148', strength: 1.9}],
  ['midori', {hex: '#7eb548', strength: 2.1}],
  ['chartreuse', {hex: '#8ea33b', strength: 1.6}],
  ['espresso', {hex: '#361c12', strength: 2.5}],
  ['coffee', {hex: '#3f2217', strength: 2.2}],
  ['chocolate', {hex: '#4e2d1d', strength: 2.0}],
  ['cola', {hex: '#4a2417', strength: 2.0}],
  ['whiskey', {hex: '#b86220', strength: 1.2}],
  ['whisky', {hex: '#b86220', strength: 1.2}],
  ['bourbon', {hex: '#b86220', strength: 1.2}],
  ['scotch', {hex: '#c4832c', strength: 1.15}],
  ['brandy', {hex: '#9d4c1c', strength: 1.3}],
  ['cognac', {hex: '#9d4c1c', strength: 1.3}],
  ['rum', {hex: '#d1984d', strength: 0.7}],
  ['vermouth', {hex: '#9e4432', strength: 1.1}],
  ['wine', {hex: '#752333', strength: 1.7}],
  ['port', {hex: '#641c2c', strength: 2.1}],
  ['cream', {hex: '#efe8d8', strength: 1.7}],
  ['milk', {hex: '#efe8d8', strength: 1.6}],
  ['coconut', {hex: '#f0eadb', strength: 1.6}],
  ['ginger', {hex: '#d9b56e', strength: 0.75}],
  ['honey', {hex: '#d89b32', strength: 0.9}],
  ['tea', {hex: '#a8642c', strength: 1.2}],
  ['prosecco', {hex: '#ebd999', strength: 0.6}],
  ['champagne', {hex: '#ebd999', strength: 0.6}],
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${[clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function mixHex(a: string, b: string, ratioB: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return rgbToHex(r1 + (r2 - r1) * ratioB, g1 + (g2 - g1) * ratioB, b1 + (b2 - b1) * ratioB);
}

function unitToOz(amount: number | null, unit: UnitType): number {
  if (amount === null || !Number.isFinite(amount) || amount <= 0) {
    if (unit === 'top') return 2;
    if (unit === 'splash') return 0.25;
    if (unit === 'rinse') return 0.08;
    return 0;
  }
  switch (unit) {
    case 'oz':
      return amount;
    case 'ml':
      return amount / 30;
    case 'cl':
      return (amount * 10) / 30;
    case 'part':
      return amount;
    case 'tbsp':
      return amount * 0.5;
    case 'tsp':
    case 'barspoon':
      return amount * 0.17;
    case 'dash':
      return amount * 0.08;
    case 'splash':
      return amount * 0.25;
    case 'cup':
      return amount * 8;
    case 'top':
      return 2;
    case 'rinse':
      return 0.08;
    case 'whole':
      return amount * 0.75;
    default:
      return 0;
  }
}

function lookupIngredientColor(
  item: RecipeIngredient,
  ingredientMap: Record<string, IngredientDef>
): ColorSpec | null {
  if (INGREDIENT_COLORS[item.ingredientId]) {
    return INGREDIENT_COLORS[item.ingredientId];
  }
  const haystack = `${item.ingredientId} ${ingredientMap[item.ingredientId]?.name ?? ''}`.toLowerCase();
  for (const [kw, spec] of KEYWORD_FALLBACKS) {
    if (haystack.includes(kw)) return spec;
  }
  return {hex: '#e2dfd1', strength: 0.4};
}

function computeLiquidHex(
  recipe: Recipe,
  ingredientMap: Record<string, IngredientDef>
): string {
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let totalWeight = 0;

  for (const item of recipe.ingredients) {
    // Ignore purely optional garnishes or rim seasonings when blending liquid color
    if (item.unit === 'slice' || item.unit === 'wedge' || item.unit === 'leaf' || item.unit === 'sprig') {
      continue;
    }
    if (item.optional && (item.ingredientId === 'salt' || item.ingredientId === 'black-pepper' || item.ingredientId === 'cocktail-cherry')) {
      continue;
    }

    const spec = lookupIngredientColor(item, ingredientMap);
    if (!spec || spec.strength <= 0) continue;

    // Slight dampening for optional modifiers so core drink hue remains recognizable
    const optionalFactor = item.optional ? 0.35 : 1;
    const oz = unitToOz(item.amount, item.unit);
    if (oz <= 0) continue;

    const weight = oz * spec.strength * optionalFactor;
    const [r, g, b] = hexToRgb(spec.hex);
    rSum += r * weight;
    gSum += g * weight;
    bSum += b * weight;
    totalWeight += weight;
  }

  if (totalWeight <= 0) {
    return '#e2dfd1';
  }

  return rgbToHex(rSum / totalWeight, gSum / totalWeight, bSum / totalWeight);
}

function parseGarnish(recipe: Recipe): {garnish: GarnishKind; hasSaltRim: boolean} {
  const g = (recipe.garnish ?? '').toLowerCase().trim();
  const hasSaltRim = g.includes('salt rim') || g.includes('salted rim');

  if (!g || g === 'none') {
    // Subtle fallback from explicit non-liquid garnish rows
    const ids = new Set(recipe.ingredients.map((i) => i.ingredientId));
    if (ids.has('mint')) return {garnish: 'mint', hasSaltRim};
    if (ids.has('cocktail-cherry')) return {garnish: 'cherry', hasSaltRim};
    return {garnish: 'none', hasSaltRim};
  }

  if (g.includes('olive')) return {garnish: 'olives', hasSaltRim};
  if (g.includes('coffee bean')) return {garnish: 'coffee-beans', hasSaltRim};
  if (g.includes('pineapple')) return {garnish: 'pineapple', hasSaltRim};
  if (g.includes('cucumber')) return {garnish: 'cucumber', hasSaltRim};
  if (g.includes('mint')) return {garnish: 'mint', hasSaltRim};
  if (g.includes('grapefruit')) return {garnish: 'grapefruit-wedge', hasSaltRim};
  if (g.includes('lime wheel') || g.includes('lime slice')) return {garnish: 'lime-wheel', hasSaltRim};
  if (g.includes('lime wedge') || g.includes('lime shell')) return {garnish: 'lime-wedge', hasSaltRim};
  if (g.includes('lemon twist') || g.includes('lemon peel')) return {garnish: 'lemon-twist', hasSaltRim};
  if (g.includes('lemon wheel') || g.includes('lemon slice') || g.includes('lemon wedge')) {
    return {garnish: g.includes('wedge') ? 'lemon-wedge' : 'lemon-wheel', hasSaltRim};
  }
  if (g.includes('orange peel') || g.includes('orange twist')) return {garnish: 'orange-peel', hasSaltRim};
  if (g.includes('orange slice') || g.includes('orange wheel') || g.includes('orange wedge')) {
    return {garnish: 'orange-slice', hasSaltRim};
  }
  if (g.includes('cherry')) return {garnish: 'cherry', hasSaltRim};
  if (g.includes('lime')) return {garnish: 'lime-wedge', hasSaltRim};
  if (g.includes('lemon')) return {garnish: 'lemon-twist', hasSaltRim};
  if (g.includes('orange')) return {garnish: 'orange-slice', hasSaltRim};
  if (hasSaltRim) return {garnish: 'salt-rim', hasSaltRim: true};

  return {garnish: 'none', hasSaltRim};
}

export function deriveRecipeVisual(
  recipe: Recipe,
  ingredientMap: Record<string, IngredientDef>
): RecipeVisual {
  const liquidHex = computeLiquidHex(recipe, ingredientMap);
  // Subtle crisp top-surface highlight tint (flat, never glossy)
  const liquidHighlightHex = mixHex(liquidHex, '#fdfbf7', 0.28);
  const {garnish, hasSaltRim} = parseGarnish(recipe);
  return {liquidHex, liquidHighlightHex, garnish, hasSaltRim};
}
