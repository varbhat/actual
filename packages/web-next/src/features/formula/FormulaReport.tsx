import { lazy, Suspense, useRef } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { EditorView } from '@codemirror/view';

import { cn } from '#components/ui/cn';
import { Card } from '#features/reports/Card';
import { ReportShell } from '#features/reports/ReportShell';
import { useWidgetState } from '#features/reports/useWidgetState';
import { useCategories } from '#lib/data';

import { FormulaResult } from './FormulaResult';
import { FunctionReference } from './FunctionReference';
import { QueryManager } from './QueryManager';
import { formulaThemeColors } from './themeColors';
import { DEFAULT_FORMULA, useFormulaWidget } from './useFormulaWidget';
import type { FormulaMeta } from './useFormulaWidget';

// CodeMirror is heavy; only load it on the formula pages (as desktop does).
const FormulaEditor = lazy(() =>
  import('./FormulaEditor').then(m => ({ default: m.FormulaEditor })),
);

/** Actual's Formula card editor: result preview, formula, display, queries. */
export function FormulaReport({ widgetId }: { widgetId?: string }) {
  const { t } = useTranslation();
  const { meta, update, save, dirty } = useWidgetState<FormulaMeta>(widgetId, {
    formula: DEFAULT_FORMULA,
    queries: {},
    fontSizeMode: 'dynamic',
    staticFontSize: 32,
    showTitle: true,
  });
  const { result, isLoading, error, customColor } = useFormulaWidget(meta);
  const { data: categories } = useCategories();
  const editorView = useRef<EditorView | null>(null);

  const queries = meta.queries ?? {};
  const groupNames = new Map(
    (categories?.grouped ?? []).map(g => [g.id, g.name]),
  );
  const categoryBadges = Object.fromEntries(
    (categories?.list ?? [])
      .filter(c => !c.tombstone && !c.hidden)
      .map(c => {
        const group = groupNames.get(c.group);
        return [c.id, group ? `${group} -> ${c.name}` : c.name];
      }),
  );
  const colorVariables = {
    RESULT:
      typeof result === 'number' || typeof result === 'string' ? result : 0,
    ...formulaThemeColors(),
  };

  const insert = (text: string) => {
    const view = editorView.current;
    if (!view) {
      update({ formula: (meta.formula ?? '') + text });
      return;
    }
    view.dispatch(view.state.replaceSelection(text));
    view.focus();
  };

  const label = 'mb-1.5 block text-[12px] font-semibold text-ink-muted';
  const field =
    'h-8 rounded-lg border border-line-strong bg-canvas px-2 text-[13px]';
  const editorFrame =
    'overflow-hidden rounded-lg border border-line-strong bg-canvas focus-within:border-primary';
  return (
    <ReportShell
      title={meta.name || t('Formula')}
      onSaveWidget={save}
      dirty={dirty}
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="min-w-0 space-y-5">
          <label className="flex w-fit items-center gap-2 text-[13px]">
            <input
              type="checkbox"
              checked={meta.showTitle ?? true}
              onChange={e => update({ showTitle: e.target.checked })}
              className="size-4 accent-[var(--color-primary)]"
            />
            <Trans>Show title</Trans>
          </label>

          <div>
            <span className={label}>
              <Trans>Result</Trans>
            </span>
            <div className="scrollbar-thin flex h-[120px] w-full flex-col overflow-auto rounded-xl bg-surface">
              <FormulaResult
                value={result}
                loading={isLoading}
                error={error}
                fontSizeMode={meta.fontSizeMode}
                staticFontSize={meta.staticFontSize}
                customColor={customColor}
              />
            </div>
          </div>

          <div>
            <span className={label}>
              <Trans>Formula</Trans>
            </span>
            <div
              className={cn(
                editorFrame,
                'h-[260px]',
                error && 'border-danger focus-within:border-danger',
              )}
            >
              <Suspense
                fallback={
                  <div className="p-3 text-[13px] text-ink-muted">
                    <Trans>Loading…</Trans>
                  </div>
                }
              >
                <FormulaEditor
                  value={meta.formula ?? ''}
                  onChange={formula => update({ formula })}
                  mode="query"
                  queries={queries}
                  categoryBadges={categoryBadges}
                  ariaLabel={t('Formula')}
                  onCreateEditor={view => {
                    editorView.current = view;
                  }}
                />
              </Suspense>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-4 text-[13px]">
            <label>
              <span className={label}>
                <Trans>Font size</Trans>
              </span>
              <select
                aria-label={t('Font size')}
                className={field}
                value={meta.fontSizeMode ?? 'dynamic'}
                onChange={e =>
                  update({
                    fontSizeMode:
                      e.target.value === 'static' ? 'static' : 'dynamic',
                  })
                }
              >
                <option value="dynamic">
                  <Trans>Dynamic</Trans>
                </option>
                <option value="static">
                  <Trans>Static</Trans>
                </option>
              </select>
            </label>
            {meta.fontSizeMode === 'static' && (
              <label>
                <span className={label}>
                  <Trans>Font size (px)</Trans>
                </span>
                <input
                  aria-label={t('Font size (px)')}
                  type="number"
                  min={8}
                  max={200}
                  className={cn(field, 'w-24')}
                  value={meta.staticFontSize ?? 32}
                  onChange={e =>
                    update({ staticFontSize: Number(e.target.value) || 32 })
                  }
                />
              </label>
            )}
          </div>

          <div>
            <span className={label}>
              <Trans>Conditional color (optional)</Trans>
            </span>
            <div className={editorFrame}>
              <Suspense fallback={<div className="h-8" />}>
                <FormulaEditor
                  value={meta.colorFormula ?? ''}
                  onChange={colorFormula => update({ colorFormula })}
                  mode="query"
                  queries={queries}
                  variables={colorVariables}
                  categoryBadges={categoryBadges}
                  singleLine
                  showLineNumbers={false}
                  height="auto"
                  ariaLabel={t('Conditional color formula')}
                />
              </Suspense>
            </div>
            <span className="mt-1.5 block text-[12px] text-ink-muted">
              <Trans>
                Formula that returns a color (e.g., &ldquo;red&rdquo;,
                &ldquo;#ff0000&rdquo;). Leave blank for default. Use RESULT
                variable to access the main formula result.
              </Trans>
            </span>
          </div>
        </Card>

        <div className="min-w-0 space-y-4">
          <Card>
            <QueryManager
              queries={queries}
              onChange={next =>
                update({
                  queries: next,
                  queriesVersion: (meta.queriesVersion ?? 0) + 1,
                })
              }
            />
          </Card>
          <Card className="flex max-h-[560px] min-h-0 flex-col">
            <span className={cn(label, 'mb-2')}>
              <Trans>Functions</Trans>
            </span>
            <FunctionReference mode="query" onInsert={insert} />
          </Card>
        </div>
      </div>
    </ReportShell>
  );
}
