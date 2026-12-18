'use client';

import { Search, X } from 'lucide-react';
import MiniSearch from 'minisearch';
import { useRouter } from 'next/navigation';
import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react';
import type { SearchDoc } from './build-index';

type Hit = Pick<SearchDoc, 'href' | 'title' | 'context'>;

let indexPromise: Promise<MiniSearch<SearchDoc>> | undefined;

function loadIndex(): Promise<MiniSearch<SearchDoc>> {
  indexPromise ??= fetch('/search-index.json')
    .then(async (response) => {
      if (!response.ok) throw new Error(`Search index: ${response.status}`);
      const index = new MiniSearch<SearchDoc>({
        fields: ['title', 'context', 'text'],
        storeFields: ['href', 'title', 'context'],
        searchOptions: {
          boost: { title: 4, context: 2 },
          prefix: true,
          fuzzy: 0.15,
          combineWith: 'AND',
        },
      });
      index.addAll((await response.json()) as SearchDoc[]);
      return index;
    })
    .catch((error: unknown) => {
      indexPromise = undefined;
      throw error;
    });
  return indexPromise;
}

export function SearchDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [index, setIndex] = useState<MiniSearch<SearchDoc> | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);

  const open = useCallback(() => {
    if (dialog.current?.open) return;
    setQuery('');
    setSelected(0);
    setFailed(false);
    dialog.current?.showModal();
    loadIndex().then(setIndex, () => setFailed(true));
  }, []);

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        open();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const hits = (query.trim() && index ? index.search(query).slice(0, 8) : []) as unknown as Hit[];

  function go(hit: Hit | undefined) {
    if (!hit) return;
    dialog.current?.close();
    router.push(hit.href);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      if (hits.length) setSelected((selected + step + hits.length) % hits.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      go(hits[selected]);
    }
  }

  return (
    <>
      <button type="button" onClick={open} className="search-trigger">
        <Search size={16} aria-hidden />
        <span className="search-label">Search</span>
        <kbd>Ctrl K</kbd>
      </button>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape already closes a modal dialog */}
      <dialog
        ref={dialog}
        aria-label="Search"
        className="search-dialog"
        onClick={(event) => event.target === dialog.current && dialog.current?.close()}
      >
        <div>
          <div className="search-field">
            <input
              type="text"
              role="combobox"
              aria-expanded={hits.length > 0}
              aria-controls="search-results"
              aria-activedescendant={hits[selected] ? `search-hit-${selected}` : undefined}
              aria-label="Search guides, problems and companies"
              placeholder="Search guides, problems and companies"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSelected(0);
              }}
              onKeyDown={onKeyDown}
            />
            <button
              type="button"
              className="icon-button search-close"
              aria-label="Close search"
              onClick={() => dialog.current?.close()}
            >
              <X size={18} aria-hidden />
            </button>
          </div>
          <p className="sr-only" aria-live="polite">
            {query.trim() && index
              ? hits.length === 0
                ? 'No results'
                : `${hits.length} ${hits.length === 1 ? 'result' : 'results'}`
              : ''}
          </p>
          <div id="search-results" role="listbox" aria-label="Results">
            {hits.map((hit, i) => (
              // biome-ignore lint/a11y/useKeyWithClickEvents: keys are handled on the input
              <div
                key={hit.href}
                id={`search-hit-${i}`}
                role="option"
                tabIndex={-1}
                aria-selected={i === selected}
                onMouseMove={() => setSelected(i)}
                onClick={() => go(hit)}
              >
                <span>{hit.title}</span>
                <span className="text-sm text-muted">{hit.context}</span>
              </div>
            ))}
          </div>
          {failed && (
            <p className="p-4 text-muted">Search couldn't load. Close this and try again.</p>
          )}
          {index && query.trim() && hits.length === 0 && (
            <p className="p-4 text-muted">Nothing matches “{query}”.</p>
          )}
        </div>
      </dialog>
    </>
  );
}
