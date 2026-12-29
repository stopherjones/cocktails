import {UnitType} from '../types';

const OZ_TO_ML = 30;

const FRACTION_SYMBOLS: [number, string][] = [
  [0.125, '⅛'],
  [0.25, '¼'],
  [0.333, '⅓'],
  [0.5, '½'],
  [0.667, '⅔'],
  [0.75, '¾'],
];

export function formatFraction(value: number): string {
  if (value <= 0) return '0';
  const whole = Math.floor(value + 0.001);
  const remainder = value - whole;

  if (remainder < 0.05) {
    return `${whole}`;
  }
  if (remainder > 0.94) {
    return `${whole + 1}`;
  }

  let bestSym = '';
  let bestDiff = 0.08;
  for (const [frac, sym] of FRACTION_SYMBOLS) {
    const diff = Math.abs(remainder - frac);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestSym = sym;
    }
  }

  if (bestSym) {
    return whole > 0 ? `${whole}${bestSym}` : bestSym;
  }

  return Number(value.toFixed(2)).toString();
}

function roundMl(ml: number): number {
  if (ml < 10) {
    return Math.max(1, Math.round(ml));
  }
  if (ml < 25) {
    return Math.round(ml / 2.5) * 2.5;
  }
  return Math.round(ml / 5) * 5;
}

function pluralizeUnit(unit: UnitType, value: number): string {
  const plural = value > 1.01;
  switch (unit) {
    case 'dash':
      return plural ? 'dashes' : 'dash';
    case 'splash':
      return plural ? 'splashes' : 'splash';
    case 'barspoon':
      return plural ? 'barspoons' : 'barspoon';
    case 'slice':
      return plural ? 'slices' : 'slice';
    case 'wedge':
      return plural ? 'wedges' : 'wedge';
    case 'sprig':
      return plural ? 'sprigs' : 'sprig';
    case 'leaf':
      return plural ? 'leaves' : 'leaf';
    case 'piece':
      return plural ? 'pieces' : 'piece';
    case 'drop':
      return plural ? 'drops' : 'drop';
    case 'part':
      return plural ? 'parts' : 'part';
    case 'cup':
      return plural ? 'cups' : 'cup';
    case 'whole':
      return '';
    case 'top':
      return 'top';
    case 'rinse':
      return 'rinse';
    default:
      return unit;
  }
}

export function formatMeasurement(
  amount: number | null,
  amountMax: number | null | undefined,
  unit: UnitType,
  preferredUnit: 'oz' | 'ml',
  scale = 1
): string {
  if (unit === 'top') {
    return 'Top with';
  }
  if (unit === 'rinse') {
    return 'Rinse';
  }
  if (amount === null || Number.isNaN(amount)) {
    return unit ? unit : '';
  }

  const scaled = amount * scale;
  const scaledMax = amountMax ? amountMax * scale : null;

  // Convert between oz, ml, and cl when preferred unit is requested
  if (unit === 'oz' || unit === 'ml' || unit === 'cl') {
    let ozValue = scaled;
    if (unit === 'ml') ozValue = scaled / OZ_TO_ML;
    if (unit === 'cl') ozValue = (scaled * 10) / OZ_TO_ML;

    let ozMaxValue: number | null = null;
    if (scaledMax !== null) {
      if (unit === 'oz') ozMaxValue = scaledMax;
      else if (unit === 'ml') ozMaxValue = scaledMax / OZ_TO_ML;
      else if (unit === 'cl') ozMaxValue = (scaledMax * 10) / OZ_TO_ML;
    }

    if (preferredUnit === 'ml') {
      const mlVal =
        unit === 'ml' ? roundMl(scaled) : unit === 'cl' ? roundMl(scaled * 10) : roundMl(ozValue * OZ_TO_ML);
      if (ozMaxValue !== null) {
        const mlMax =
          unit === 'ml'
            ? roundMl(scaledMax!)
            : unit === 'cl'
              ? roundMl(scaledMax! * 10)
              : roundMl(ozMaxValue * OZ_TO_ML);
        return `${mlVal}–${mlMax} ml`;
      }
      return `${mlVal} ml`;
    }

    const ozStr = formatFraction(ozValue);
    if (ozMaxValue !== null) {
      return `${ozStr}–${formatFraction(ozMaxValue)} oz`;
    }
    return `${ozStr} oz`;
  }

  const qtyStr =
    scaledMax !== null
      ? `${formatFraction(scaled)}–${formatFraction(scaledMax)}`
      : formatFraction(scaled);
  const label = pluralizeUnit(unit, scaledMax ?? scaled);
  return label ? `${qtyStr} ${label}` : qtyStr;
}
