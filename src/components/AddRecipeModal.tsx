import {AlertCircle, Check, Loader2, Plus, Search, Trash2, X} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {
  GLASS_LABELS,
  GlassType,
  IngredientCategory,
  IngredientDef,
  MethodType,
  Recipe,
  RecipeIngredient,
  UnitType,
  UserPreferences,
} from '../types';
import {
  CocktailDbPreview,
  CocktailDbSummary,
  filterCocktailDbByIngredient,
  lookupCocktailDbById,
  searchCocktailDb,
} from '../utils/cocktaildb';
import {matchRecipe, slugifyId} from '../utils/matcher';
import {parseRecipeText} from '../utils/parser';
import {formatMeasurement} from '../utils/units';
import {CocktailImage} from './CocktailImage';
import {IngredientTypeahead} from './IngredientTypeahead';

type ModalTab = 'paste' | 'manual' | 'cocktaildb';
type CocktailDbMode = 'name' | 'ingredient';

interface DraftRow {
  key: string;
  ingredientId: string | null;
  name: string;
  amount: string;
  unit: UnitType;
  optional: boolean;
  note: string;
}

interface AddRecipeModalProps {
  open: boolean;
  editingRecipe: Recipe | null;
  allIngredients: IngredientDef[];
  shelfIds: string[];
  preferences: UserPreferences;
  onClose: () => void;
  onSaveRecipe: (recipe: Recipe, newIngredients: IngredientDef[], isOverride: boolean) => void;
}

const SPIRIT_OPTIONS = ['Gin', 'Vodka', 'Rum', 'Whiskey', 'Tequila', 'Mezcal', 'Brandy', 'Liqueur', 'Other'];
const UNIT_OPTIONS: {value: UnitType; label: string}[] = [
  {value: 'oz', label: 'oz'},
  {value: 'ml', label: 'ml'},
  {value: 'cl', label: 'cl'},
  {value: 'dash', label: 'dash'},
  {value: 'tsp', label: 'tsp'},
  {value: 'tbsp', label: 'tbsp'},
  {value: 'barspoon', label: 'barspoon'},
  {value: 'splash', label: 'splash'},
  {value: 'part', label: 'part'},
  {value: 'leaf', label: 'leaf'},
  {value: 'slice', label: 'slice'},
  {value: 'wedge', label: 'wedge'},
  {value: 'top', label: 'top with'},
  {value: 'rinse', label: 'rinse'},
  {value: 'whole', label: 'whole'},
  {value: '', label: 'none'},
];

function createEmptyRow(): DraftRow {
  return {
    key: `row-${Math.random().toString(36).slice(2, 9)}`,
    ingredientId: null,
    name: '',
    amount: '1',
    unit: 'oz',
    optional: false,
    note: '',
  };
}

export function AddRecipeModal({
  open,
  editingRecipe,
  allIngredients,
  shelfIds,
  preferences,
  onClose,
  onSaveRecipe,
}: AddRecipeModalProps) {
  const [tab, setTab] = useState<ModalTab>('paste');

  // Paste & Parse state
  const [pasteText, setPasteText] = useState('');

  // Manual form state
  const [name, setName] = useState('');
  const [baseSpirit, setBaseSpirit] = useState('Gin');
  const [glass, setGlass] = useState<GlassType>('coupe');
  const [method, setMethod] = useState<MethodType>('Shaken');
  const [description, setDescription] = useState('');
  const [garnish, setGarnish] = useState('');
  const [instructionsText, setInstructionsText] = useState('');
  const [rows, setRows] = useState<DraftRow[]>([createEmptyRow(), createEmptyRow()]);
  const [formError, setFormError] = useState<string | null>(null);

  // CocktailDB state
  const [cdbMode, setCdbMode] = useState<CocktailDbMode>('name');
  const [cdbQuery, setCdbQuery] = useState('');
  const [cdbLoading, setCdbLoading] = useState(false);
  const [cdbError, setCdbError] = useState<string | null>(null);
  const [cdbResults, setCdbResults] = useState<CocktailDbPreview[] | null>(null);
  const [cdbSummaries, setCdbSummaries] = useState<CocktailDbSummary[] | null>(null);
  const [cdbPreviewCache, setCdbPreviewCache] = useState<Record<string, CocktailDbPreview>>({});
  const [cdbBusyId, setCdbBusyId] = useState<string | null>(null);
  const [importedIds, setImportedIds] = useState<Set<string>>(new Set());

  const ingredientMap = useMemo(
    () => Object.fromEntries(allIngredients.map((i) => [i.id, i])),
    [allIngredients]
  );

  useEffect(() => {
    if (!open) return;
    setFormError(null);
    setCdbError(null);
    if (editingRecipe) {
      setTab('manual');
      setName(editingRecipe.name);
      setBaseSpirit(editingRecipe.baseSpirit);
      setGlass(editingRecipe.glass);
      setMethod(editingRecipe.method);
      setDescription(editingRecipe.description);
      setGarnish(editingRecipe.garnish);
      setInstructionsText(editingRecipe.instructions.join('\n'));
      setRows(
        editingRecipe.ingredients.map((ing, idx) => ({
          key: `edit-${idx}-${ing.ingredientId}`,
          ingredientId: ing.ingredientId,
          name: ingredientMap[ing.ingredientId]?.name ?? ing.ingredientId,
          amount: ing.amount !== null ? String(ing.amount) : '',
          unit: ing.unit,
          optional: Boolean(ing.optional),
          note: ing.note ?? '',
        }))
      );
    } else {
      setTab('paste');
      setPasteText('');
      setName('');
      setBaseSpirit('Gin');
      setGlass('coupe');
      setMethod('Shaken');
      setDescription('');
      setGarnish('');
      setInstructionsText('');
      setRows([createEmptyRow(), createEmptyRow()]);
      setCdbMode('name');
      setCdbQuery('');
      setCdbResults(null);
      setCdbSummaries(null);
      setCdbPreviewCache({});
      setCdbBusyId(null);
      setImportedIds(new Set());
    }
  }, [open, editingRecipe, ingredientMap]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const parsedPreview = useMemo(
    () => parseRecipeText(pasteText, allIngredients),
    [pasteText, allIngredients]
  );

  const shelfSet = useMemo(() => new Set(shelfIds), [shelfIds]);

  if (!open) return null;

  function loadParsedIntoManual() {
    if (parsedPreview.title) setName(parsedPreview.title);
    if (parsedPreview.ingredients.length > 0) {
      setRows(
        parsedPreview.ingredients.map((p, idx) => ({
          key: `parsed-${idx}-${Date.now()}`,
          ingredientId: p.matchedIngredientId,
          name: p.ingredientName,
          amount: p.amount !== null ? String(p.amount) : '',
          unit: p.unit,
          optional: p.optional,
          note: p.note,
        }))
      );
    }
    if (parsedPreview.instructions.length > 0) {
      setInstructionsText(parsedPreview.instructions.join('\n'));
    }
    setTab('manual');
  }

  function handleSaveManual(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError('Please enter a cocktail name.');
      return;
    }

    const validRows = rows.filter((r) => r.name.trim().length > 0);
    if (validRows.length === 0) {
      setFormError('Add at least one ingredient.');
      return;
    }

    const newIngredients: IngredientDef[] = [];
    const seenNewIds = new Set<string>();
    const finalIngredients: RecipeIngredient[] = [];

    for (const row of validRows) {
      let id = row.ingredientId;
      if (!id) {
        const candidateId = slugifyId(row.name);
        id = candidateId;
        if (!ingredientMap[candidateId] && !seenNewIds.has(candidateId)) {
          seenNewIds.add(candidateId);
          newIngredients.push({
            id: candidateId,
            name: row.name.trim(),
            category: 'pantry' as IngredientCategory,
            isCustom: true,
          });
        }
      }

      const num = row.amount.trim() === '' ? null : Number(row.amount);
      finalIngredients.push({
        ingredientId: id,
        amount: num !== null && Number.isFinite(num) ? num : null,
        unit: row.unit,
        optional: row.optional || undefined,
        note: row.note.trim() || undefined,
      });
    }

    const instructions = instructionsText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const isCuratedOverride = Boolean(editingRecipe && editingRecipe.source === 'curated');
    const recipe: Recipe = {
      id: editingRecipe ? editingRecipe.id : `custom-${slugifyId(trimmedName)}-${Date.now().toString(36)}`,
      name: trimmedName,
      source: editingRecipe ? editingRecipe.source : 'custom',
      glass,
      method,
      baseSpirit,
      description: description.trim() || `${method} ${baseSpirit.toLowerCase()} cocktail.`,
      garnish: garnish.trim(),
      ingredients: finalIngredients,
      instructions: instructions.length > 0 ? instructions : ['Combine ingredients and serve chilled.'],
      externalId: editingRecipe?.externalId,
      imageUrl: editingRecipe?.imageUrl,
      createdAt: editingRecipe?.createdAt ?? new Date().toISOString(),
    };

    onSaveRecipe(recipe, newIngredients, isCuratedOverride);
    onClose();
  }

  function switchCocktailDbMode(nextMode: CocktailDbMode) {
    if (nextMode === cdbMode) return;
    setCdbMode(nextMode);
    setCdbError(null);
    setCdbResults(null);
    setCdbSummaries(null);
  }

  async function handleCocktailDbSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!cdbQuery.trim()) return;
    setCdbLoading(true);
    setCdbError(null);
    try {
      if (cdbMode === 'name') {
        const results = await searchCocktailDb(cdbQuery, allIngredients);
        setCdbResults(results);
        setCdbSummaries(null);
      } else {
        const summaries = await filterCocktailDbByIngredient(cdbQuery);
        setCdbSummaries(summaries);
        setCdbResults(null);
      }
    } catch (err) {
      setCdbError(
        err instanceof Error
          ? `${err.message} Check your internet connection or paste the recipe manually.`
          : 'Could not reach TheCocktailDB.'
      );
      setCdbResults(cdbMode === 'name' ? [] : null);
      setCdbSummaries(cdbMode === 'ingredient' ? [] : null);
    } finally {
      setCdbLoading(false);
    }
  }

  async function resolvePreview(idDrink: string): Promise<CocktailDbPreview | null> {
    if (cdbPreviewCache[idDrink]) return cdbPreviewCache[idDrink];
    setCdbBusyId(idDrink);
    setCdbError(null);
    try {
      const preview = await lookupCocktailDbById(idDrink, allIngredients);
      if (!preview) {
        setCdbError('Could not load details for that cocktail from TheCocktailDB.');
        return null;
      }
      setCdbPreviewCache((prev) => ({...prev, [idDrink]: preview}));
      return preview;
    } catch (err) {
      setCdbError(
        err instanceof Error ? err.message : 'Could not fetch recipe details from TheCocktailDB.'
      );
      return null;
    } finally {
      setCdbBusyId(null);
    }
  }

  async function handlePreviewSummary(idDrink: string) {
    await resolvePreview(idDrink);
  }

  async function handleImportSummary(idDrink: string) {
    const preview = await resolvePreview(idDrink);
    if (!preview) return;
    handleImportFromDb(preview);
  }

  function handleImportFromDb(preview: CocktailDbPreview) {
    onSaveRecipe(preview.recipe, preview.newIngredients, false);
    setImportedIds((prev) => new Set([...prev, preview.recipe.id]));
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={editingRecipe ? 'Edit recipe' : 'Add recipe'}
    >
      <div className="fixed inset-0 bg-slate-950/35" onClick={onClose} aria-hidden="true" />

      <div className="animate-fade-up relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">
            {editingRecipe ? `Edit ${editingRecipe.name}` : 'Add Recipe'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode tabs (only when creating) */}
        {!editingRecipe && (
          <div className="border-b border-slate-200 bg-slate-50 px-6 py-3">
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Add recipe method">
              {(
                [
                  {id: 'paste', label: 'Paste & Parse'},
                  {id: 'manual', label: 'Manual Entry'},
                  {id: 'cocktaildb', label: 'Search CocktailDB'},
                ] as {id: ModalTab; label: string}[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    tab === t.id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {tab === 'paste' && (
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Paste any recipe text from a website or note
                </label>
                <textarea
                  rows={7}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder={`Example:\nClover Club\n2 oz gin\n¾ oz fresh lemon juice\n½ oz raspberry syrup\n1 egg white (optional)\n\nInstructions:\nDry shake, then shake with ice and strain into a coupe.`}
                  className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>

              {pasteText.trim().length > 0 && (
                <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900">
                      Parsed Preview
                      {parsedPreview.title ? `: ${parsedPreview.title}` : ''}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-slate-500">
                      {parsedPreview.ingredients.length} ingredients
                    </span>
                  </div>

                  {parsedPreview.ingredients.length > 0 && (
                    <ul className="divide-y divide-slate-200/70 text-sm">
                      {parsedPreview.ingredients.map((p, i) => (
                        <li key={i} className="flex items-center justify-between gap-3 py-1.5">
                          <div className="min-w-0">
                            <span className="mr-2 font-mono text-xs tabular-nums text-slate-600">
                              {formatMeasurement(
                                p.amount,
                                p.amountMax,
                                p.unit,
                                preferences.unit,
                                1
                              ) || '—'}
                            </span>
                            <span className="text-slate-900">{p.ingredientName}</span>
                            {p.optional && (
                              <span className="ml-1.5 text-xs text-slate-400">(optional)</span>
                            )}
                          </div>
                          <span
                            className={`text-xs shrink-0 ${
                              p.confidence === 'matched'
                                ? 'text-emerald-700'
                                : p.confidence === 'new'
                                  ? 'text-amber-700'
                                  : 'text-slate-500'
                            }`}
                          >
                            {p.confidence === 'matched'
                              ? 'Matched'
                              : p.confidence === 'new'
                                ? 'New ingredient'
                                : 'Check'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {parsedPreview.instructions.length > 0 && (
                    <div className="border-t border-slate-200 pt-2 text-xs text-slate-600">
                      {parsedPreview.instructions.length} instruction{' '}
                      {parsedPreview.instructions.length === 1 ? 'step' : 'steps'} detected.
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={loadParsedIntoManual}
                      className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
                    >
                      Review & Save in Form
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'manual' && (
            <form id="manual-recipe-form" onSubmit={handleSaveManual} className="space-y-5">
              {formError && (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-700">Drink Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Gin Basil Smash"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Base Spirit</label>
                  <select
                    value={baseSpirit}
                    onChange={(e) => setBaseSpirit(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  >
                    {SPIRIT_OPTIONS.map((sp) => (
                      <option key={sp} value={sp}>
                        {sp}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Glass</label>
                    <select
                      value={glass}
                      onChange={(e) => setGlass(e.target.value as GlassType)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                    >
                      {(Object.keys(GLASS_LABELS) as GlassType[]).map((g) => (
                        <option key={g} value={g}>
                          {GLASS_LABELS[g]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Method</label>
                    <select
                      value={method}
                      onChange={(e) => setMethod(e.target.value as MethodType)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                    >
                      {(['Shaken', 'Stirred', 'Built', 'Blended'] as MethodType[]).map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Ingredients rows */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-700">Ingredients</label>
                  <button
                    type="button"
                    onClick={() => setRows((prev) => [...prev, createEmptyRow()])}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-900"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Row
                  </button>
                </div>

                <div className="space-y-2">
                  {rows.map((row) => (
                    <div key={row.key} className="grid grid-cols-12 items-center gap-2">
                      <div className="col-span-3 sm:col-span-2">
                        <input
                          type="text"
                          inputMode="decimal"
                          value={row.amount}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((r) => (r.key === row.key ? {...r, amount: e.target.value} : r))
                            )
                          }
                          placeholder="Qty"
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-slate-900 focus:outline-none"
                        />
                      </div>
                      <div className="col-span-4 sm:col-span-2">
                        <select
                          value={row.unit}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((r) =>
                                r.key === row.key ? {...r, unit: e.target.value as UnitType} : r
                              )
                            )
                          }
                          aria-label="Unit"
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                        >
                          {UNIT_OPTIONS.map((u) => (
                            <option key={u.label} value={u.value}>
                              {u.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-span-10 sm:col-span-6">
                        <IngredientTypeahead
                          compact
                          allIngredients={allIngredients}
                          initialValue={row.name}
                          clearOnSelect={false}
                          placeholder="Ingredient name..."
                          onInputChange={(val) =>
                            setRows((prev) =>
                              prev.map((r) =>
                                r.key === row.key
                                  ? {...r, ingredientId: null, name: val}
                                  : r
                              )
                            )
                          }
                          onSelect={(ing) =>
                            setRows((prev) =>
                              prev.map((r) =>
                                r.key === row.key ? {...r, ingredientId: ing.id, name: ing.name} : r
                              )
                            )
                          }
                          onCreateNew={(customName) =>
                            setRows((prev) =>
                              prev.map((r) =>
                                r.key === row.key
                                  ? {...r, ingredientId: null, name: customName}
                                  : r
                              )
                            )
                          }
                        />
                      </div>
                      <div className="col-span-2 sm:col-span-2 flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setRows((prev) =>
                              prev.map((r) =>
                                r.key === row.key ? {...r, optional: !r.optional} : r
                              )
                            )
                          }
                          title={row.optional ? 'Optional ingredient' : 'Required ingredient'}
                          className={`rounded px-1.5 py-1 text-[11px] font-medium transition-colors ${
                            row.optional
                              ? 'bg-slate-200 text-slate-800'
                              : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                          }`}
                        >
                          Opt
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.key !== row.key) : prev))
                          }
                          aria-label="Remove ingredient row"
                          className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Short Description (optional)
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Crisp, herbaceous, bright citrus..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Instructions (one step per line)
                </label>
                <textarea
                  rows={4}
                  value={instructionsText}
                  onChange={(e) => setInstructionsText(e.target.value)}
                  placeholder="Combine all ingredients in a shaker with ice.&#10;Shake hard for 12 seconds and double strain into a chilled coupe."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Garnish (optional)
                </label>
                <input
                  type="text"
                  value={garnish}
                  onChange={(e) => setGarnish(e.target.value)}
                  placeholder="e.g. Orange peel"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </form>
          )}

          {tab === 'cocktaildb' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Search mode">
                {(
                  [
                    {id: 'name', label: 'By Name'},
                    {id: 'ingredient', label: 'By Ingredient'},
                  ] as {id: CocktailDbMode; label: string}[]
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    aria-pressed={cdbMode === mode.id}
                    onClick={() => switchCocktailDbMode(mode.id)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                      cdbMode === mode.id
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleCocktailDbSearch} className="flex gap-2">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={cdbQuery}
                    onChange={(e) => setCdbQuery(e.target.value)}
                    placeholder={
                      cdbMode === 'name'
                        ? 'Search by name (e.g. Clover Club, Jungle Bird, Spritz)...'
                        : 'Search by single ingredient (e.g. Gin, Campari, Bourbon)...'
                    }
                    className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={cdbLoading || !cdbQuery.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white whitespace-nowrap hover:bg-slate-800 disabled:opacity-50"
                >
                  {cdbLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
                </button>
              </form>

              {cdbError && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{cdbError}</span>
                </div>
              )}

              {cdbResults === null && cdbSummaries === null && !cdbLoading && (
                <p className="py-8 text-center text-sm text-slate-500">
                  {cdbMode === 'name'
                    ? 'Optionally pull recipes from TheCocktailDB’s public catalog and save local copies to your Shelfbar library.'
                    : 'Find cocktails containing a single ingredient on TheCocktailDB, then preview or import any recipe to your library.'}
                </p>
              )}

              {cdbMode === 'name' && cdbResults !== null && cdbResults.length === 0 && !cdbLoading && !cdbError && (
                <p className="py-8 text-center text-sm text-slate-500">
                  No matching cocktails found on TheCocktailDB. Try a shorter name or add it manually.
                </p>
              )}

              {cdbMode === 'ingredient' && cdbSummaries !== null && cdbSummaries.length === 0 && !cdbLoading && !cdbError && (
                <p className="py-8 text-center text-sm text-slate-500">
                  No cocktails found for that ingredient. Try a standard name like Gin, Vodka, Bourbon, Campari, or Lime juice.
                </p>
              )}

              {cdbMode === 'name' && cdbResults && cdbResults.length > 0 && (
                <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
                  {cdbResults.map((preview) => {
                    const alreadyImported = importedIds.has(preview.recipe.id);
                    const mergedMap = {
                      ...ingredientMap,
                      ...Object.fromEntries(preview.newIngredients.map((i) => [i.id, i])),
                    };
                    const match = matchRecipe(preview.recipe, shelfSet, mergedMap, preferences);

                    return (
                      <div
                        key={preview.recipe.id}
                        className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <CocktailImage
                            src={preview.recipe.imageUrl}
                            alt={preview.recipe.name}
                            glass={preview.recipe.glass}
                            size="thumb"
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-slate-900">
                              {preview.recipe.name}
                            </div>
                            <div className="mt-0.5 text-xs text-slate-500">
                              {preview.recipe.baseSpirit}
                              <span aria-hidden="true"> · </span>
                              {GLASS_LABELS[preview.recipe.glass]}
                              <span aria-hidden="true"> · </span>
                              {preview.recipe.ingredients.length} ingredients
                              <span aria-hidden="true"> · </span>
                              {match.missingCount === 0 ? (
                                <span className="text-emerald-700">Ready with your shelf</span>
                              ) : (
                                <span>Missing {match.missingCount}</span>
                              )}
                            </div>
                            <div className="mt-1 truncate text-xs text-slate-500">
                              {preview.recipe.ingredients
                                .map((i) => mergedMap[i.ingredientId]?.name ?? i.ingredientId)
                                .join(', ')}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleImportFromDb(preview)}
                          disabled={alreadyImported}
                          className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                            alreadyImported
                              ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'bg-slate-900 text-white hover:bg-slate-800'
                          }`}
                        >
                          {alreadyImported ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Saved
                            </>
                          ) : (
                            'Import'
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {cdbMode === 'ingredient' && cdbSummaries && cdbSummaries.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs text-slate-500 tabular-nums">
                    {cdbSummaries.length} {cdbSummaries.length === 1 ? 'cocktail' : 'cocktails'} found
                  </p>
                  <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
                    {cdbSummaries.map((summary) => {
                      const recipeId = `cdb-${summary.idDrink}`;
                      const alreadyImported = importedIds.has(recipeId);
                      const cached = cdbPreviewCache[summary.idDrink];
                      const isBusy = cdbBusyId === summary.idDrink;
                      const mergedMap = cached
                        ? {
                            ...ingredientMap,
                            ...Object.fromEntries(cached.newIngredients.map((i) => [i.id, i])),
                          }
                        : ingredientMap;
                      const match = cached
                        ? matchRecipe(cached.recipe, shelfSet, mergedMap, preferences)
                        : null;

                      return (
                        <div
                          key={summary.idDrink}
                          className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <CocktailImage
                              src={summary.strDrinkThumb}
                              alt={summary.strDrink}
                              glass={cached?.recipe.glass ?? 'rocks'}
                              size="thumb"
                            />
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-slate-900">
                                {summary.strDrink}
                              </div>
                              {cached && match ? (
                                <>
                                  <div className="mt-0.5 text-xs text-slate-500">
                                    {cached.recipe.baseSpirit}
                                    <span aria-hidden="true"> · </span>
                                    {GLASS_LABELS[cached.recipe.glass]}
                                    <span aria-hidden="true"> · </span>
                                    {cached.recipe.ingredients.length} ingredients
                                    <span aria-hidden="true"> · </span>
                                    {match.missingCount === 0 ? (
                                      <span className="text-emerald-700">Ready with your shelf</span>
                                    ) : (
                                      <span>Missing {match.missingCount}</span>
                                    )}
                                  </div>
                                  <div className="mt-1 truncate text-xs text-slate-500">
                                    {cached.recipe.ingredients
                                      .map((i) => mergedMap[i.ingredientId]?.name ?? i.ingredientId)
                                      .join(', ')}
                                  </div>
                                </>
                              ) : (
                                <div className="mt-0.5 text-xs text-slate-400">
                                  Tap Preview to load full ingredients
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {!cached && (
                              <button
                                type="button"
                                onClick={() => handlePreviewSummary(summary.idDrink)}
                                disabled={isBusy}
                                className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 whitespace-nowrap hover:bg-slate-50 disabled:opacity-50"
                              >
                                {isBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Preview'}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleImportSummary(summary.idDrink)}
                              disabled={alreadyImported || isBusy}
                              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors disabled:opacity-50 ${
                                alreadyImported
                                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                                  : 'bg-slate-900 text-white hover:bg-slate-800'
                              }`}
                            >
                              {alreadyImported ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  Saved
                                </>
                              ) : isBusy ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                'Import'
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer for Manual tab */}
        {tab === 'manual' && (
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="manual-recipe-form"
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
            >
              {editingRecipe ? 'Save Changes' : 'Save Recipe'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
