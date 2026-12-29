import {Plus, Search} from 'lucide-react';
import {useEffect, useId, useMemo, useRef, useState} from 'react';
import {CATEGORY_LABELS, IngredientDef} from '../types';
import {searchIngredients} from '../utils/matcher';

interface IngredientTypeaheadProps {
  allIngredients: IngredientDef[];
  excludeIds?: Set<string>;
  placeholder?: string;
  onSelect: (ingredient: IngredientDef) => void;
  onCreateNew?: (name: string) => void;
  autoFocus?: boolean;
  initialValue?: string;
  clearOnSelect?: boolean;
  compact?: boolean;
  onInputChange?: (value: string) => void;
}

export function IngredientTypeahead({
  allIngredients,
  excludeIds,
  placeholder = 'Search spirits, mixers, or syrups...',
  onSelect,
  onCreateNew,
  autoFocus = false,
  initialValue = '',
  clearOnSelect = true,
  compact = false,
  onInputChange,
}: IngredientTypeaheadProps) {
  const [query, setQuery] = useState(initialValue);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const matches = useMemo(
    () => searchIngredients(query, allIngredients, excludeIds, 8),
    [query, allIngredients, excludeIds]
  );

  const trimmed = query.trim();
  const hasExactMatch = useMemo(
    () =>
      trimmed.length > 0 &&
      allIngredients.some((item) => item.name.toLowerCase() === trimmed.toLowerCase()),
    [allIngredients, trimmed]
  );

  const showCreate = Boolean(onCreateNew && trimmed.length >= 2 && !hasExactMatch);
  const totalOptions = matches.length + (showCreate ? 1 : 0);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  function chooseItem(item: IngredientDef) {
    onSelect(item);
    setQuery(clearOnSelect ? '' : item.name);
    setOpen(false);
  }

  function chooseCreate() {
    if (!onCreateNew || !trimmed) return;
    onCreateNew(trimmed);
    setQuery(clearOnSelect ? '' : trimmed);
    setOpen(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setOpen(true);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (totalOptions > 0) setActiveIndex((prev) => (prev + 1) % totalOptions);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (totalOptions > 0) setActiveIndex((prev) => (prev - 1 + totalOptions) % totalOptions);
    } else if (e.key === 'Escape') {
      setOpen(false);
    } else if (e.key === 'Enter' && open && totalOptions > 0) {
      e.preventDefault();
      if (activeIndex < matches.length) {
        chooseItem(matches[activeIndex]);
      } else if (showCreate) {
        chooseCreate();
      }
    }
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <Search
          className={`pointer-events-none absolute left-3 text-slate-400 ${
            compact ? 'h-3.5 w-3.5' : 'h-4 w-4'
          }`}
          aria-hidden="true"
        />
        <input
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          value={query}
          autoFocus={autoFocus}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            onInputChange?.(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          className={`w-full rounded-lg border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none ${
            compact ? 'py-2 pl-9 pr-3 text-sm' : 'py-2.5 pl-10 pr-3 text-sm'
          }`}
        />
      </div>

      {open && (matches.length > 0 || showCreate) && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 z-30 mt-1.5 max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
        >
          {matches.map((item, idx) => (
            <li
              key={item.id}
              role="option"
              aria-selected={idx === activeIndex}
              onMouseEnter={() => setActiveIndex(idx)}
              onMouseDown={(e) => {
                e.preventDefault();
                chooseItem(item);
              }}
              className={`flex cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-sm transition-colors ${
                idx === activeIndex ? 'bg-slate-100 text-slate-900' : 'text-slate-700'
              }`}
            >
              <span className="font-medium text-slate-900">{item.name}</span>
              <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
                {CATEGORY_LABELS[item.category]}
              </span>
            </li>
          ))}

          {showCreate && (
            <li
              role="option"
              aria-selected={activeIndex === matches.length}
              onMouseEnter={() => setActiveIndex(matches.length)}
              onMouseDown={(e) => {
                e.preventDefault();
                chooseCreate();
              }}
              className={`flex cursor-pointer items-center gap-2 border-t border-slate-100 px-3.5 py-2.5 text-sm transition-colors ${
                activeIndex === matches.length ? 'bg-slate-100 text-slate-900' : 'text-slate-700'
              }`}
            >
              <Plus className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
              <span>
                Add <strong className="font-semibold text-slate-900">&ldquo;{trimmed}&rdquo;</strong> as custom ingredient
              </span>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
