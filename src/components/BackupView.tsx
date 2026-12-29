import {AlertCircle, CheckCircle2, Download, RotateCcw, Upload} from 'lucide-react';
import {useRef, useState} from 'react';
import {PersistedState} from '../types';
import {exportBackupJson, parseBackupFile} from '../utils/storage';

interface BackupViewProps {
  state: PersistedState;
  totalRecipes: number;
  onImportMerge: (incoming: PersistedState) => void;
  onImportReplace: (incoming: PersistedState) => void;
  onResetAll: () => void;
}

export function BackupView({
  state,
  totalRecipes,
  onImportMerge,
  onImportReplace,
  onResetAll,
}: BackupViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<{
    state: PersistedState;
    exportedAt?: string;
    fileName: string;
  } | null>(null);
  const [importDone, setImportDone] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setImportDone(null);

    try {
      const text = await file.text();
      const result = parseBackupFile(text);
      if (!result.ok || !result.state) {
        setPendingImport(null);
        setImportError(result.error ?? 'Could not read backup file.');
      } else {
        setPendingImport({
          state: result.state,
          exportedAt: result.exportedAt,
          fileName: file.name,
        });
      }
    } catch {
      setImportError('Failed to read the selected file.');
    } finally {
      e.target.value = '';
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          Backup & Restore
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Your shelf, shopping list, and custom recipes stay in your browser’s local storage. Export a JSON file anytime to back up or move to another device.
        </p>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {state.shelfIds.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">Shelf items</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {totalRecipes}
          </div>
          <div className="mt-1 text-xs text-slate-500">Total recipes</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {state.customRecipes.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">Saved custom</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {state.shoppingList.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">Shopping list</div>
        </div>
      </div>

      {/* Export card */}
      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Export Backup</h2>
          <p className="mt-1 text-sm text-slate-600">
            Download a single portable JSON file containing your shelf, custom ingredients, recipes, edits, and preferences.
          </p>
        </div>
        <button
          type="button"
          onClick={() => exportBackupJson(state)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 hover:bg-slate-800 transition-colors"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Download JSON
        </button>
      </section>

      {/* Import card */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Import Backup</h2>
            <p className="mt-1 text-sm text-slate-600">
              Restore a previously downloaded Shelfbar JSON file. You can merge it with what you have or replace everything.
            </p>
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 whitespace-nowrap hover:bg-slate-50 transition-colors"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Choose File
            </button>
          </div>
        </div>

        {importError && (
          <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{importError}</span>
          </div>
        )}

        {importDone && (
          <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{importDone}</span>
          </div>
        )}

        {pendingImport && (
          <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div>
              <div className="text-sm font-semibold text-slate-900">
                Ready to restore: {pendingImport.fileName}
              </div>
              <div className="mt-1 text-xs text-slate-600">
                {pendingImport.state.shelfIds.length} shelf items
                <span aria-hidden="true"> · </span>
                {pendingImport.state.customRecipes.length} custom recipes
                <span aria-hidden="true"> · </span>
                {pendingImport.state.shoppingList.length} shopping items
                {pendingImport.exportedAt && (
                  <>
                    <span aria-hidden="true"> · </span>
                    Exported {new Date(pendingImport.exportedAt).toLocaleDateString()}
                  </>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onImportMerge(pendingImport.state);
                  setImportDone('Backup merged with your current shelf and recipes.');
                  setPendingImport(null);
                }}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
              >
                Merge with Current
              </button>
              <button
                type="button"
                onClick={() => {
                  onImportReplace(pendingImport.state);
                  setImportDone('Current data replaced with the imported backup.');
                  setPendingImport(null);
                }}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 transition-colors"
              >
                Replace Everything
              </button>
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="px-3 py-2 text-xs text-slate-500 hover:text-slate-900"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Reset card */}
      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Reset Local Data</h2>
          <p className="mt-1 text-sm text-slate-600">
            Clear your shelf, shopping list, and custom recipes, restoring the original curated cocktail list.
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 whitespace-nowrap hover:border-red-200 hover:bg-red-50 hover:text-red-700 transition-colors"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset Data
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onResetAll();
                setConfirmReset(false);
                setImportDone('All local data has been reset.');
              }}
              className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-medium text-white whitespace-nowrap hover:bg-red-700 transition-colors"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 whitespace-nowrap hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
