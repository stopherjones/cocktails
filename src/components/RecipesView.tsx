import {Plus, Search} from 'lucide-react';
import {useMemo, useState} from 'react';
import {GLASS_LABELS, MatchTier, RecipeMatch, UserPreferences} from '../types';
import {GlassIcon} from './GlassIcon';

type FilterTab = 'make-now' | 'substitutes' | 'almost' | 'all';

interface RecipesViewProps {
  matches: RecipeMatch[];
  shelfCount: number;
  hasDismissedStarter: boolean;
  preferences: UserPreferences;
  onSelectRecipe: (recipeId: string) => void;
  onToggleUnit: (unit: 'oz' | 'ml') => void;
  onLoadStarterShelf: () => void;
  onDismissStarter: () => void;
  onGoToShelf: () => void;
}

export function RecipesView({
  matches,
  shelfCount,
  hasDismissedStarter,
  preferences,
  onSelectRecipe,
  onToggleUnit,
  onLoadStarterShelf,
  onDismissStarter,
  onGoToShelf,
}: RecipesViewProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>(shelfCount > 0 ? 'make-now' : 'all');
  const [spiritFilter, setSpiritFilter] = useState<string>('All');
  const [search, setSearch] = useState('');

  const counts = useMemo(() => {
    let makeNow = 0;
    let substitutes = 0;
    let almost = 0;
    for (const m of matches) {
      if (m.tier === 'make-now') makeNow += 1;
      else if (m.tier === 'substitutes') substitutes += 1;
      else if (m.tier === 'almost') almost += 1;
    }
    return {makeNow, substitutes, almost, all: matches.length};
  }, [matches]);

  const spirits = useMemo(() => {
    const set = new Set<string>();
    for (const m of matches) set.add(m.recipe.baseSpirit);
    return ['All', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [matches]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return matches
      .filter((m) => {
        if (activeTab === 'make-now' && m.tier !== 'make-now') return false;
        if (activeTab === 'substitutes' && m.tier !== 'make-now' && m.tier !== 'substitutes') {
          return false;
        }
        if (activeTab === 'almost' && m.tier !== 'almost') return false;
        if (spiritFilter !== 'All' && m.recipe.baseSpirit !== spiritFilter) return false;
        if (q) {
          const inName = m.recipe.name.toLowerCase().includes(q);
          const inSpirit = m.recipe.baseSpirit.toLowerCase().includes(q);
          const inIng = m.matched.some(
            (i) =>
              i.ingredientName.toLowerCase().includes(q) ||
              i.matchedWithName?.toLowerCase().includes(q)
          );
          return inName || inSpirit || inIng;
        }
        return true;
      })
      .sort((a, b) => {
        const order: Record<MatchTier, number> = {
          'make-now': 0,
          substitutes: 1,
          almost: 2,
          missing: 3,
        };
        if (order[a.tier] !== order[b.tier]) return order[a.tier] - order[b.tier];
        if (a.missingCount !== b.missingCount) return a.missingCount - b.missingCount;
        return a.recipe.name.localeCompare(b.recipe.name);
      });
  }, [matches, activeTab, spiritFilter, search]);

  const tabs: {id: FilterTab; label: string; count: number}[] = [
    {id: 'make-now', label: 'Make Now', count: counts.makeNow},
    {id: 'substitutes', label: 'With Subs', count: counts.makeNow + counts.substitutes},
    {id: 'almost', label: 'Missing 1–2', count: counts.almost},
    {id: 'all', label: 'All Recipes', count: counts.all},
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Cocktail Library
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {shelfCount === 0
              ? 'Add what you have on your shelf to see what you can pour tonight.'
              : `${counts.makeNow} exact matches, ${counts.substitutes} with substitutes, and ${counts.almost} missing 1–2 items.`}
          </p>
        </div>

        <div
          className="inline-flex items-center self-start rounded-lg bg-slate-100 p-1"
          role="group"
          aria-label="Measurement units"
        >
          <button
            type="button"
            onClick={() => onToggleUnit('oz')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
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
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              preferences.unit === 'ml'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            ml
          </button>
        </div>
      </div>

      {shelfCount === 0 && !hasDismissedStarter && (
        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-slate-900">Your shelf is currently empty</h2>
            <p className="text-sm text-slate-600">
              Load 14 everyday essentials (gin, vodka, rum, bourbon, citrus, mixers) to try matching immediately, or build your shelf from scratch.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onLoadStarterShelf();
                setActiveTab('substitutes');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white whitespace-nowrap hover:bg-slate-800 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Start with Essentials
            </button>
            <button
              type="button"
              onClick={onGoToShelf}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 whitespace-nowrap hover:bg-slate-100 transition-colors"
            >
              Add Manually
            </button>
            <button
              type="button"
              onClick={onDismissStarter}
              className="px-2 py-2 text-xs text-slate-500 whitespace-nowrap hover:text-slate-800 transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  activeTab === tab.id ? 'text-slate-600' : 'text-slate-400'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search drink or ingredient..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />
          </div>
          <select
            value={spiritFilter}
            onChange={(e) => setSpiritFilter(e.target.value)}
            aria-label="Filter by base spirit"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-900 focus:outline-none"
          >
            {spirits.map((sp) => (
              <option key={sp} value={sp}>
                {sp === 'All' ? 'All Spirits' : sp}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
          <p className="text-sm font-medium text-slate-900">No cocktails match this view yet.</p>
          <p className="mt-1 text-sm text-slate-500">
            {activeTab === 'make-now'
              ? 'Try checking With Subs or Missing 1–2, or add a few bottles to your shelf.'
              : 'Clear your search or choose a different spirit filter.'}
          </p>
          <div className="mt-4 flex items-center justify-center gap-3">
            {activeTab !== 'all' && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('all');
                  setSearch('');
                  setSpiritFilter('All');
                }}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Show All Recipes
              </button>
            )}
            <button
              type="button"
              onClick={onGoToShelf}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
            >
              Update My Shelf
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((match) => (
            <RecipeCard key={match.recipe.id} match={match} onClick={() => onSelectRecipe(match.recipe.id)} />
          ))}
        </div>
      )}
    </div>
  );
}

interface RecipeCardProps {
  match: RecipeMatch;
  onClick: () => void;
}

function RecipeCard({match, onClick}: RecipeCardProps) {
  const {recipe, tier, substituted, missingRequired} = match;

  let statusLabel = '';
  let statusColor = 'text-slate-500';
  let statusDetail = '';

  if (tier === 'make-now') {
    statusLabel = 'Ready to make';
    statusColor = 'text-emerald-700';
  } else if (tier === 'substitutes') {
    statusLabel = substituted.length === 1 ? '1 substitute' : `${substituted.length} substitutes`;
    statusColor = 'text-amber-700';
    statusDetail = substituted
      .slice(0, 2)
      .map((s) => `${s.matchedWithName} for ${s.ingredientName}`)
      .join(' · ');
  } else if (tier === 'almost') {
    statusLabel = `Missing ${missingRequired.length}`;
    statusColor = 'text-slate-700';
    statusDetail = `Need ${missingRequired.map((m) => m.ingredientName).join(', ')}`;
  } else {
    statusLabel = `Missing ${missingRequired.length}`;
    statusColor = 'text-slate-500';
    statusDetail = `Need ${missingRequired
      .slice(0, 3)
      .map((m) => m.ingredientName)
      .join(', ')}${missingRequired.length > 3 ? ` +${missingRequired.length - 3}` : ''}`;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-slate-400 focus-visible:border-slate-900"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-slate-900 group-hover:text-slate-700">
              {recipe.name}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {recipe.baseSpirit}
              <span aria-hidden="true"> · </span>
              {GLASS_LABELS[recipe.glass]}
              <span aria-hidden="true"> · </span>
              {recipe.method}
              {recipe.source !== 'curated' && (
                <>
                  <span aria-hidden="true"> · </span>
                  {recipe.source === 'cocktaildb' ? 'Imported' : 'Custom'}
                </>
              )}
            </p>
          </div>
          <GlassIcon
            glass={recipe.glass}
            className="h-6 w-6 shrink-0 text-slate-400 transition-colors group-hover:text-slate-700"
          />
        </div>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {recipe.description}
        </p>
      </div>

      <div className="mt-4 flex flex-col gap-0.5 border-t border-slate-100 pt-3">
        <span className={`text-xs font-medium ${statusColor}`}>{statusLabel}</span>
        {statusDetail && <span className="truncate text-xs text-slate-500">{statusDetail}</span>}
      </div>
    </button>
  );
}
