import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import {
  getFormulaFunctionCategoryConfig,
  getFormulaFunctionsForMode,
} from './formulaCatalog';
import type { FormulaFunctionCategory, FormulaMode } from './formulaCatalog';

/** Searchable function list (Actual's formula catalog); click inserts `NAME(`. */
export function FunctionReference({
  mode,
  onInsert,
  extra = [],
}: {
  mode: FormulaMode;
  onInsert: (text: string) => void;
  /** Extra names to list first (e.g. rule fields), inserted verbatim. */
  extra?: Array<{ name: string; description: string }>;
}) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const config = getFormulaFunctionCategoryConfig();
  const fns = Object.values(getFormulaFunctionsForMode(mode));
  const s = search.trim().toLowerCase();
  const match = (name: string, description: string) =>
    !s ||
    name.toLowerCase().includes(s) ||
    description.toLowerCase().includes(s);
  const groups = (Object.keys(config) as FormulaFunctionCategory[])
    .sort((a, b) => config[a].order - config[b].order)
    .map(cat => ({
      cat,
      items: fns.filter(
        f => f.category === cat && match(f.name, f.description),
      ),
    }))
    .filter(g => g.items.length);
  const fields = extra.filter(f => match(f.name, f.description));
  const item = (
    key: string,
    label: string,
    description: string,
    insert: string,
    params?: string,
  ) => (
    <li key={key}>
      <button
        type="button"
        onClick={() => onInsert(insert)}
        className="w-full rounded-md px-2 py-1 text-left hover:bg-primary-soft"
      >
        <span className="font-mono text-[12px] font-semibold text-primary">
          {label}
          {params != null && <span className="text-ink-muted">({params})</span>}
        </span>
        <span className="block text-[12px] text-ink-muted">{description}</span>
      </button>
    </li>
  );
  return (
    <div className="flex min-h-0 flex-col gap-2">
      <input
        type="search"
        aria-label={t('Search functions')}
        placeholder={t('Search functions')}
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="h-8 shrink-0 rounded-lg border border-line-strong bg-canvas px-2 text-[13px]"
      />
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto pr-1">
        {fields.length > 0 && (
          <section className="mb-2">
            <h3 className="px-2 pb-1 text-[11px] font-semibold tracking-wide text-ink-faint uppercase">
              <Trans>Transaction fields</Trans>
            </h3>
            <ul>
              {fields.map(f =>
                item(`field-${f.name}`, f.name, f.description, f.name),
              )}
            </ul>
          </section>
        )}
        {groups.map(g => (
          <section key={g.cat} className="mb-2">
            <h3 className="px-2 pb-1 text-[11px] font-semibold tracking-wide text-ink-faint uppercase">
              {/* The catalog's sections carry desktop's emoji (shown in the
                  editor's autocomplete); the reference headings drop it. */}
              {config[g.cat].section.replace(/^[^\p{L}]+/u, '')}
            </h3>
            <ul>
              {g.items.map(f =>
                item(
                  f.name,
                  f.name,
                  f.description,
                  `${f.name}(`,
                  f.parameters.map(p => p.name).join(', '),
                ),
              )}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
