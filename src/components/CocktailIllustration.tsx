import {useId} from 'react';
import {GlassType, IngredientDef, Recipe} from '../types';
import {deriveRecipeVisual, GarnishKind} from '../utils/cocktailVisual';

interface CocktailIllustrationProps {
  recipe?: Recipe;
  glass?: GlassType;
  ingredientMap?: Record<string, IngredientDef>;
  size: 'thumb' | 'card' | 'hero';
  className?: string;
}

const INK = '#1f3b32';
const GLASS_TINT = '#fdfbf7';
const COPPER_BODY = '#c87d4b';

interface GlassGeometry {
  rimY: number;
  rimLeft: number;
  rimRight: number;
  liquidTopY: number;
  liquidLeftAtTop: number;
  liquidRightAtTop: number;
  clipPath: string;
  outline: React.ReactNode;
  liquidBack?: React.ReactNode;
}

function getGlassGeometry(glass: GlassType): GlassGeometry {
  switch (glass) {
    case 'coupe':
      return {
        rimY: 22,
        rimLeft: 14,
        rimRight: 50,
        liquidTopY: 26,
        liquidLeftAtTop: 15,
        liquidRightAtTop: 49,
        clipPath: 'M14 22 H50 C50 34 42 40 32 40 C22 40 14 34 14 22 Z',
        outline: (
          <>
            <path d="M14 22 H50 C50 34 42 40 32 40 C22 40 14 34 14 22 Z" fill="none" stroke={INK} strokeWidth={1.75} strokeLinejoin="round" />
            <path d="M32 40 V55" stroke={INK} strokeWidth={1.75} strokeLinecap="round" />
            <path d="M22 55 H42" stroke={INK} strokeWidth={1.75} strokeLinecap="round" />
          </>
        ),
      };
    case 'martini':
      return {
        rimY: 18,
        rimLeft: 12,
        rimRight: 52,
        liquidTopY: 23,
        liquidLeftAtTop: 16,
        liquidRightAtTop: 48,
        clipPath: 'M12 18 H52 L32 39 Z',
        outline: (
          <>
            <path d="M12 18 H52 L32 39 Z" fill="none" stroke={INK} strokeWidth={1.75} strokeLinejoin="round" />
            <path d="M32 39 V55" stroke={INK} strokeWidth={1.75} strokeLinecap="round" />
            <path d="M22 55 H42" stroke={INK} strokeWidth={1.75} strokeLinecap="round" />
          </>
        ),
      };
    case 'nick-and-nora':
      return {
        rimY: 19,
        rimLeft: 19,
        rimRight: 45,
        liquidTopY: 24,
        liquidLeftAtTop: 19.5,
        liquidRightAtTop: 44.5,
        clipPath: 'M19 19 H45 V29 C45 36.2 39.2 41 32 41 C24.8 41 19 36.2 19 29 Z',
        outline: (
          <>
            <path d="M19 19 H45 V29 C45 36.2 39.2 41 32 41 C24.8 41 19 36.2 19 29 Z" fill="none" stroke={INK} strokeWidth={1.75} strokeLinejoin="round" />
            <path d="M32 41 V55" stroke={INK} strokeWidth={1.75} strokeLinecap="round" />
            <path d="M23 55 H41" stroke={INK} strokeWidth={1.75} strokeLinecap="round" />
          </>
        ),
      };
    case 'rocks':
      return {
        rimY: 24,
        rimLeft: 17,
        rimRight: 47,
        liquidTopY: 31,
        liquidLeftAtTop: 18,
        liquidRightAtTop: 46,
        clipPath: 'M17 24 H47 L45 53 H19 Z',
        outline: (
          <>
            <path d="M17 24 H47 L45 53 H19 Z" fill="none" stroke={INK} strokeWidth={1.75} strokeLinejoin="round" />
            <line x1="19.5" y1="48" x2="44.5" y2="48" stroke={INK} strokeWidth={1.25} strokeOpacity={0.35} />
          </>
        ),
      };
    case 'highball':
      return {
        rimY: 13,
        rimLeft: 21,
        rimRight: 43,
        liquidTopY: 20,
        liquidLeftAtTop: 21.5,
        liquidRightAtTop: 42.5,
        clipPath: 'M21 13 H43 L41.5 55 H22.5 Z',
        outline: (
          <>
            <path d="M21 13 H43 L41.5 55 H22.5 Z" fill="none" stroke={INK} strokeWidth={1.75} strokeLinejoin="round" />
            <line x1="22.8" y1="51" x2="41.2" y2="51" stroke={INK} strokeWidth={1.25} strokeOpacity={0.3} />
          </>
        ),
      };
    case 'flute':
      return {
        rimY: 11,
        rimLeft: 24,
        rimRight: 40,
        liquidTopY: 18,
        liquidLeftAtTop: 24,
        liquidRightAtTop: 40,
        clipPath: 'M24 11 H40 V31 C40 35.5 36.5 39 32 39 C27.5 39 24 35.5 24 31 Z',
        outline: (
          <>
            <path d="M24 11 H40 V31 C40 35.5 36.5 39 32 39 C27.5 39 24 35.5 24 31 Z" fill="none" stroke={INK} strokeWidth={1.75} strokeLinejoin="round" />
            <path d="M32 39 V55" stroke={INK} strokeWidth={1.75} strokeLinecap="round" />
            <path d="M24 55 H40" stroke={INK} strokeWidth={1.75} strokeLinecap="round" />
          </>
        ),
      };
    case 'mug':
      return {
        rimY: 22,
        rimLeft: 17,
        rimRight: 41,
        liquidTopY: 25,
        liquidLeftAtTop: 17,
        liquidRightAtTop: 41,
        clipPath: 'M17 22 H41 V49 C41 51.8 38.8 54 36 54 H22 C19.2 54 17 51.8 17 49 Z',
        liquidBack: (
          <path d="M17 22 H41 V49 C41 51.8 38.8 54 36 54 H22 C19.2 54 17 51.8 17 49 Z" fill={COPPER_BODY} />
        ),
        outline: (
          <>
            <path d="M41 28 H46 C48.8 28 51 30.2 51 33 V38 C51 40.8 48.8 43 46 43 H41" fill="none" stroke={INK} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M17 22 H41 V49 C41 51.8 38.8 54 36 54 H22 C19.2 54 17 51.8 17 49 Z" fill="none" stroke={INK} strokeWidth={1.75} strokeLinejoin="round" />
          </>
        ),
      };
    case 'hurricane':
      return {
        rimY: 11,
        rimLeft: 21,
        rimRight: 43,
        liquidTopY: 18,
        liquidLeftAtTop: 22,
        liquidRightAtTop: 42,
        clipPath: 'M21 11 H43 C42.5 18 39 22 39 27 C39 32 43.5 36.5 41.5 42 C40 46 36.5 48 32 48 C27.5 48 24 46 22.5 42 C20.5 36.5 25 32 25 27 C25 22 21.5 18 21 11 Z',
        outline: (
          <>
            <path d="M21 11 H43 C42.5 18 39 22 39 27 C39 32 43.5 36.5 41.5 42 C40 46 36.5 48 32 48 C27.5 48 24 46 22.5 42 C20.5 36.5 25 32 25 27 C25 22 21.5 18 21 11 Z" fill="none" stroke={INK} strokeWidth={1.75} strokeLinejoin="round" />
            <path d="M32 48 V55" stroke={INK} strokeWidth={1.75} strokeLinecap="round" />
            <path d="M23 55 H41" stroke={INK} strokeWidth={1.75} strokeLinecap="round" />
          </>
        ),
      };
    case 'wine':
      return {
        rimY: 14,
        rimLeft: 20,
        rimRight: 44,
        liquidTopY: 22,
        liquidLeftAtTop: 19,
        liquidRightAtTop: 45,
        clipPath: 'M20 14 H44 C45 26 40 37 32 37 C24 37 19 26 20 14 Z',
        outline: (
          <>
            <path d="M20 14 H44 C45 26 40 37 32 37 C24 37 19 26 20 14 Z" fill="none" stroke={INK} strokeWidth={1.75} strokeLinejoin="round" />
            <path d="M32 37 V55" stroke={INK} strokeWidth={1.75} strokeLinecap="round" />
            <path d="M23 55 H41" stroke={INK} strokeWidth={1.75} strokeLinecap="round" />
          </>
        ),
      };
    case 'shot':
      return {
        rimY: 29,
        rimLeft: 22,
        rimRight: 42,
        liquidTopY: 35,
        liquidLeftAtTop: 23,
        liquidRightAtTop: 41,
        clipPath: 'M22 29 H42 L39.5 53 H24.5 Z',
        outline: (
          <>
            <path d="M22 29 H42 L39.5 53 H24.5 Z" fill="none" stroke={INK} strokeWidth={1.75} strokeLinejoin="round" />
            <line x1="25" y1="49" x2="39" y2="49" stroke={INK} strokeWidth={1.25} strokeOpacity={0.35} />
          </>
        ),
      };
  }
}

function renderGarnish(garnish: GarnishKind, geo: GlassGeometry, hasSaltRim: boolean) {
  const rx = geo.rimRight;
  const ry = geo.rimY;
  const lx = geo.rimLeft;
  const cx = (lx + rx) / 2;

  return (
    <>
      {hasSaltRim && (
        <line
          x1={lx}
          y1={ry}
          x2={rx}
          y2={ry}
          stroke="#fdfbf7"
          strokeWidth={2.75}
          strokeLinecap="round"
          strokeDasharray="1.5 2.5"
        />
      )}

      {(garnish === 'lime-wheel' || garnish === 'lemon-wheel' || garnish === 'orange-slice') && (() => {
        const rind = garnish === 'lime-wheel' ? '#4d8241' : garnish === 'lemon-wheel' ? '#cfa428' : '#c96f24';
        const pulp = garnish === 'lime-wheel' ? '#b8d474' : garnish === 'lemon-wheel' ? '#f5de6c' : '#f29f3d';
        return (
          <g transform={`translate(${rx - 1}, ${ry})`}>
            <circle r="7.5" fill={rind} stroke={INK} strokeWidth={1.4} />
            <circle r="5.3" fill={pulp} />
            <path d="M0 -4.8 V4.8 M-4.8 0 H4.8 M-3.4 -3.4 L3.4 3.4 M3.4 -3.4 L-3.4 3.4" stroke="#fdfbf7" strokeWidth={0.9} />
          </g>
        );
      })()}

      {(garnish === 'lime-wedge' || garnish === 'lemon-wedge' || garnish === 'grapefruit-wedge') && (() => {
        const rind =
          garnish === 'lime-wedge' ? '#4d8241' : garnish === 'lemon-wedge' ? '#cfa428' : '#d86958';
        const pulp =
          garnish === 'lime-wedge' ? '#b8d474' : garnish === 'lemon-wedge' ? '#f5de6c' : '#eb9180';
        return (
          <g transform={`translate(${rx - 3}, ${ry - 1}) rotate(20)`}>
            <path d="M-8 0 A8 8 0 0 1 8 0 Z" fill={rind} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
            <path d="M-5.6 0 A5.6 5.6 0 0 1 5.6 0 Z" fill={pulp} />
          </g>
        );
      })()}

      {(garnish === 'lemon-twist' || garnish === 'orange-peel') && (() => {
        const peel = garnish === 'lemon-twist' ? '#e8c948' : '#df7f2c';
        return (
          <g transform={`translate(${rx - 3}, ${ry - 5})`}>
            <path
              d="M0 0 C5 -2 8 3 5 8 C3 11 0 9 2 6"
              fill="none"
              stroke={INK}
              strokeWidth={4}
              strokeLinecap="round"
            />
            <path
              d="M0 0 C5 -2 8 3 5 8 C3 11 0 9 2 6"
              fill="none"
              stroke={peel}
              strokeWidth={2.2}
              strokeLinecap="round"
            />
          </g>
        );
      })()}

      {garnish === 'cherry' && (
        <g transform={`translate(${cx + 3}, ${geo.liquidTopY + 1})`}>
          <path d="M1 -2 C3 -9 7 -11 10 -12" fill="none" stroke={INK} strokeWidth={1.25} strokeLinecap="round" />
          <circle r="3.6" fill="#9c242f" stroke={INK} strokeWidth={1.25} />
        </g>
      )}

      {garnish === 'olives' && (
        <g>
          <line x1={cx - 8} y1={ry - 7} x2={cx + 7} y2={geo.liquidTopY + 9} stroke={INK} strokeWidth={1.3} strokeLinecap="round" />
          <circle cx={cx - 2} cy={geo.liquidTopY} r="3.3" fill="#7c8f4f" stroke={INK} strokeWidth={1.25} />
          <circle cx={cx + 2.5} cy={geo.liquidTopY + 5} r="3.3" fill="#7c8f4f" stroke={INK} strokeWidth={1.25} />
          <circle cx={cx - 1.5} cy={geo.liquidTopY} r="1" fill="#b8322a" />
          <circle cx={cx + 3} cy={geo.liquidTopY + 5} r="1" fill="#b8322a" />
        </g>
      )}

      {garnish === 'mint' && (
        <g transform={`translate(${lx + 5}, ${ry})`}>
          <path d="M0 2 C-1 -4 -6 -6 -8 -10 C-3 -9 2 -5 2 1 Z" fill="#5d915c" stroke={INK} strokeWidth={1.25} strokeLinejoin="round" />
          <path d="M2 1 C4 -5 9 -6 12 -9 C10 -4 6 0 2 2 Z" fill="#75a872" stroke={INK} strokeWidth={1.25} strokeLinejoin="round" />
        </g>
      )}

      {garnish === 'pineapple' && (
        <g transform={`translate(${rx - 2}, ${ry})`}>
          <path d="M-2 -8 L8 -2 L2 7 L-6 1 Z" fill="#ecc442" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
        </g>
      )}

      {garnish === 'cucumber' && (
        <g transform={`translate(${rx - 1}, ${ry})`}>
          <circle r="7" fill="#58854e" stroke={INK} strokeWidth={1.35} />
          <circle r="5" fill="#bfd8ad" />
        </g>
      )}

      {garnish === 'coffee-beans' && (
        <g transform={`translate(${cx}, ${geo.liquidTopY})`}>
          <ellipse cx="-3.5" cy="0" rx="2.4" ry="1.5" transform="rotate(-15 -3.5 0)" fill="#3b2015" stroke={INK} strokeWidth={0.8} />
          <ellipse cx="2.5" cy="-1.2" rx="2.4" ry="1.5" transform="rotate(20 2.5 -1.2)" fill="#3b2015" stroke={INK} strokeWidth={0.8} />
          <ellipse cx="0.5" cy="2" rx="2.4" ry="1.5" transform="rotate(-8 0.5 2)" fill="#3b2015" stroke={INK} strokeWidth={0.8} />
        </g>
      )}
    </>
  );
}

export function CocktailIllustration({
  recipe,
  glass,
  ingredientMap = {},
  size,
  className = '',
}: CocktailIllustrationProps) {
  const clipId = useId();
  const resolvedGlass: GlassType = recipe?.glass ?? glass ?? 'rocks';
  const geo = getGlassGeometry(resolvedGlass);
  const visual = recipe ? deriveRecipeVisual(recipe, ingredientMap) : null;

  const isHero = size === 'hero';
  const boxClass = isHero
    ? `flex h-44 w-full items-center justify-center rounded-lg border border-slate-200 bg-slate-50 ${className}`
    : size === 'card'
      ? `flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 ${className}`
      : `flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 ${className}`;

  const svgClass = isHero ? 'h-36 w-36' : size === 'card' ? 'h-12 w-12' : 'h-10 w-10';

  return (
    <div className={boxClass} aria-hidden="true">
      <svg viewBox="0 0 64 64" className={svgClass} fill="none">
        <defs>
          <clipPath id={clipId}>
            <path d={geo.clipPath} />
          </clipPath>
        </defs>

        {/* Glass interior fill (subtle alabaster backing on light parchment) */}
        <path d={geo.clipPath} fill={GLASS_TINT} />

        {/* Copper mug exterior body */}
        {geo.liquidBack}

        {/* Clipped flat liquid fill */}
        {visual && (
          <g clipPath={`url(#${clipId})`}>
            <rect
              x="0"
              y={geo.liquidTopY}
              width="64"
              height={resolvedGlass === 'mug' ? 5 : 64 - geo.liquidTopY}
              fill={visual.liquidHex}
            />
            {/* Flat editorial meniscus strip */}
            <rect
              x={geo.liquidLeftAtTop - 4}
              y={geo.liquidTopY}
              width={geo.liquidRightAtTop - geo.liquidLeftAtTop + 8}
              height="2"
              fill={visual.liquidHighlightHex}
            />
          </g>
        )}

        {/* Crisp glass ink outline */}
        {geo.outline}

        {/* Optional single garnish motif */}
        {visual && renderGarnish(visual.garnish, geo, visual.hasSaltRim)}
      </svg>
    </div>
  );
}
