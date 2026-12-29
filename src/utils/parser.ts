import {IngredientDef, UnitType} from '../types';
import {slugifyId} from './matcher';

export interface ParsedIngredientLine {
  raw: string;
  amount: number | null;
  amountMax: number | null;
  unit: UnitType;
  ingredientName: string;
  matchedIngredientId: string | null;
  matchedIngredientName: string | null;
  optional: boolean;
  note: string;
  confidence: 'matched' | 'new' | 'check';
}

export interface ParsedRecipeResult {
  title: string;
  ingredients: ParsedIngredientLine[];
  instructions: string[];
}

const UNICODE_FRACTIONS: Record<string, string> = {
  '½': ' 1/2',
  '⅓': ' 1/3',
  '⅔': ' 2/3',
  '¼': ' 1/4',
  '¾': ' 3/4',
  '⅛': ' 1/8',
  '⅜': ' 3/8',
  '⅝': ' 5/8',
  '⅞': ' 7/8',
};

const UNIT_ALIASES: Record<string, UnitType> = {
  oz: 'oz',
  ounce: 'oz',
  ounces: 'oz',
  'fl oz': 'oz',
  'fl. oz': 'oz',
  'fl. oz.': 'oz',
  'fluid oz': 'oz',
  ml: 'ml',
  milliliter: 'ml',
  milliliters: 'ml',
  millilitre: 'ml',
  millilitres: 'ml',
  cl: 'cl',
  centiliter: 'cl',
  centiliters: 'cl',
  tsp: 'tsp',
  teaspoon: 'tsp',
  teaspoons: 'tsp',
  tbsp: 'tbsp',
  tablespoon: 'tbsp',
  tablespoons: 'tbsp',
  barspoon: 'barspoon',
  barspoons: 'barspoon',
  bsp: 'barspoon',
  dash: 'dash',
  dashes: 'dash',
  splash: 'splash',
  splashes: 'splash',
  part: 'part',
  parts: 'part',
  cup: 'cup',
  cups: 'cup',
  slice: 'slice',
  slices: 'slice',
  wedge: 'wedge',
  wedges: 'wedge',
  sprig: 'sprig',
  sprigs: 'sprig',
  leaf: 'leaf',
  leaves: 'leaf',
  piece: 'piece',
  pieces: 'piece',
  drop: 'drop',
  drops: 'drop',
  rinse: 'rinse',
  whole: 'whole',
};

function normalizeFractions(input: string): string {
  let out = input;
  for (const [sym, repl] of Object.entries(UNICODE_FRACTIONS)) {
    out = out.split(sym).join(repl);
  }
  return out.replace(/\s+/g, ' ').trim();
}

function parseNumberToken(token: string): number | null {
  const cleaned = token.trim();
  const mixed = cleaned.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) {
    return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  }
  const frac = cleaned.match(/^(\d+)\/(\d+)$/);
  if (frac) {
    const denom = Number(frac[2]);
    return denom === 0 ? null : Number(frac[1]) / denom;
  }
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

function cleanIngredientText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\b(freshly squeezed|fresh|chilled|cold|to taste|for garnish|garnish|of)\b/g, ' ')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function resolveIngredientMatch(
  rawName: string,
  allIngredients: IngredientDef[]
): IngredientDef | null {
  const trimmed = rawName.trim().toLowerCase();
  if (!trimmed) return null;

  const cleaned = cleanIngredientText(trimmed);

  // 1. Exact ID or name
  for (const item of allIngredients) {
    if (item.name.toLowerCase() === trimmed || item.id === slugifyId(trimmed)) {
      return item;
    }
  }

  // 2. Exact alias
  for (const item of allIngredients) {
    if (item.aliases?.some((a) => a.toLowerCase() === trimmed || a.toLowerCase() === cleaned)) {
      return item;
    }
  }

  // 3. Exact cleaned match
  for (const item of allIngredients) {
    if (cleanIngredientText(item.name) === cleaned && cleaned.length > 1) {
      return item;
    }
  }

  // 4. Best substring match (prefer longest alias/name match)
  let best: {item: IngredientDef; len: number} | null = null;
  for (const item of allIngredients) {
    const candidates = [item.name.toLowerCase(), ...(item.aliases ?? []).map((a) => a.toLowerCase())];
    for (const c of candidates) {
      if (c.length < 3) continue;
      if (trimmed.includes(c) || (cleaned.length >= 3 && cleaned.includes(c))) {
        if (!best || c.length > best.len) {
          best = {item, len: c.length};
        }
      }
    }
  }
  return best?.item ?? null;
}

function titleCase(str: string): string {
  return str
    .trim()
    .split(/\s+/)
    .map((w) => (w.length > 0 ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

export function parseIngredientLine(
  rawLine: string,
  allIngredients: IngredientDef[]
): ParsedIngredientLine {
  const original = rawLine.trim();
  let working = original.replace(/^[\-\*\•\u2022\d\)\.]+\s+(?=[a-zA-Z¼½¾⅓⅔⅛0-9])/, (m) => {
    // Only strip leading numbers if formatted like "1. " or "2) "
    if (/^\d+\s+$/.test(m)) return m;
    return '';
  });

  working = normalizeFractions(working);

  // Detect optional flag
  let optional = false;
  if (/\boptional\b/i.test(working)) {
    optional = true;
    working = working.replace(/\(\s*optional\s*\)/gi, '').replace(/,?\s*\boptional\b/gi, '').trim();
  }

  // Extract trailing parenthetical note
  let note = '';
  const parenMatch = working.match(/\(([^)]+)\)\s*$/);
  if (parenMatch) {
    note = parenMatch[1].trim();
    working = working.slice(0, parenMatch.index).trim();
  }

  let amount: number | null = null;
  let amountMax: number | null = null;
  let unit: UnitType = '';

  // Handle "Top with ..."
  const topMatch = working.match(/^top(?:\s+up)?\s+with\s+(.+)$/i);
  if (topMatch) {
    unit = 'top';
    working = topMatch[1].trim();
  } else {
    // Extract leading numeric / range quantity
    const qtyRegex =
      /^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)(?:\s*(?:-|–|to)\s*(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?))?\s*/i;
    const qtyMatch = working.match(qtyRegex);
    if (qtyMatch) {
      amount = parseNumberToken(qtyMatch[1]);
      if (qtyMatch[2]) {
        amountMax = parseNumberToken(qtyMatch[2]);
      }
      working = working.slice(qtyMatch[0].length).trim();
    }

    // Extract unit right after quantity (or leading words like "Splash of ...")
    const unitMatch = working.match(
      /^(fl\.?\s*oz\.?|fluid\s+oz|ounces?|oz|milliliters?|millilitres?|ml|centiliters?|cl|teaspoons?|tsp|tablespoons?|tbsp|barspoons?|bsp|dashes|dash|splashes|splash|parts?|cups?|slices?|wedges?|sprigs?|leaves|leaf|pieces?|drops?|rinse)\b\.?\s*(?:of\s+)?/i
    );
    if (unitMatch) {
      const token = unitMatch[1].toLowerCase().replace(/\s+/g, ' ');
      unit = UNIT_ALIASES[token] ?? '';
      working = working.slice(unitMatch[0].length).trim();
    } else if (/^of\s+/i.test(working)) {
      working = working.replace(/^of\s+/i, '').trim();
    } else if (amount !== null && /\b(juice\s+of)\b/i.test(working)) {
      working = working.replace(/\bjuice\s+of\b/i, '').trim();
    }
  }

  // Strip trailing comma preparation notes like ", lightly muddled"
  const commaIdx = working.indexOf(',');
  if (commaIdx > 2) {
    const trailing = working.slice(commaIdx + 1).trim();
    note = note ? `${note}; ${trailing}` : trailing;
    working = working.slice(0, commaIdx).trim();
  }

  const matchedDef = resolveIngredientMatch(working, allIngredients);
  const displayName = matchedDef ? matchedDef.name : titleCase(working || original);

  let confidence: ParsedIngredientLine['confidence'] = 'new';
  if (matchedDef) {
    confidence = 'matched';
  } else if (!working || working.length < 2) {
    confidence = 'check';
  }

  return {
    raw: original,
    amount,
    amountMax,
    unit,
    ingredientName: displayName,
    matchedIngredientId: matchedDef?.id ?? null,
    matchedIngredientName: matchedDef?.name ?? null,
    optional,
    note,
    confidence,
  };
}

export function parseRecipeText(
  rawText: string,
  allIngredients: IngredientDef[]
): ParsedRecipeResult {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return {title: '', ingredients: [], instructions: []};
  }

  let title = '';
  const ingredientLines: string[] = [];
  const instructionLines: string[] = [];
  let section: 'auto' | 'ingredients' | 'instructions' = 'auto';

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    const lower = line.toLowerCase().replace(/:$/, '');

    if (lower === 'ingredients' || lower === 'ingredient list') {
      section = 'ingredients';
      continue;
    }
    if (
      lower === 'instructions' ||
      lower === 'directions' ||
      lower === 'method' ||
      lower === 'preparation' ||
      lower === 'steps'
    ) {
      section = 'instructions';
      continue;
    }
    if (/^name:\s*/i.test(line)) {
      title = line.replace(/^name:\s*/i, '').trim();
      continue;
    }

    if (section === 'instructions') {
      instructionLines.push(line.replace(/^\d+[\.\)]\s*/, '').replace(/^[\-\*\•]\s*/, '').trim());
      continue;
    }

    if (section === 'ingredients') {
      ingredientLines.push(line);
      continue;
    }

    // Auto detection mode
    const looksLikeTitle =
      idx === 0 &&
      !title &&
      !/^(\d|¼|½|¾|⅓|⅔|top\s+with|splash|dash)/i.test(line) &&
      line.length <= 50 &&
      !line.endsWith('.') &&
      lines.length > 1;

    if (looksLikeTitle) {
      title = line;
      continue;
    }

    const looksLikeInstruction =
      /\b(shake|stir|strain|pour|serve|garnish|combine|muddle|build|blend|double strain|express)\b/i.test(
        line
      ) && line.length > 28;

    if (looksLikeInstruction) {
      instructionLines.push(line.replace(/^\d+[\.\)]\s*/, '').replace(/^[\-\*\•]\s*/, '').trim());
    } else {
      ingredientLines.push(line);
    }
  }

  return {
    title,
    ingredients: ingredientLines
      .map((l) => parseIngredientLine(l, allIngredients))
      .filter((p) => p.ingredientName.length > 0),
    instructions: instructionLines.filter(Boolean),
  };
}

export function parseCocktailDbMeasure(
  measure: string | null | undefined,
  ingredientName: string,
  allIngredients: IngredientDef[]
): ParsedIngredientLine {
  const combined = `${(measure ?? '').trim()} ${ingredientName.trim()}`.trim();
  const parsed = parseIngredientLine(combined, allIngredients);
  // Keep original ingredient name if measure parsing accidentally swallowed words
  if (!parsed.matchedIngredientId && ingredientName.trim()) {
    const match = resolveIngredientMatch(ingredientName, allIngredients);
    return {
      ...parsed,
      ingredientName: match ? match.name : titleCase(ingredientName),
      matchedIngredientId: match?.id ?? null,
      matchedIngredientName: match?.name ?? null,
      confidence: match ? 'matched' : 'new',
    };
  }
  return parsed;
}
