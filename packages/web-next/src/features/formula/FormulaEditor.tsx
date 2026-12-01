import { useEffect, useRef, useState } from 'react';
import { Trans } from 'react-i18next';

import { EditorView } from '@codemirror/view';
import CodeMirror, { EditorState } from '@uiw/react-codemirror';

import { Button } from '#components/ui/Button';

import { autocompleteTabAcceptHighest } from './autocompleteTabAccept';
import {
  excelFormulaExtension,
  formatMonthYear,
  parseMonthYear,
} from './codeMirror-excelLanguage';
import type {
  FormulaBadgeClick,
  MonthYearFormat,
} from './codeMirror-excelLanguage';
import { FormulaBadgeMenu } from './FormulaBadgeMenu';
import { FormulaBadgeOption } from './FormulaBadgeOption';
import { budgetQueryDimensions } from './formulaCatalog';
import type { FormulaMode } from './formulaCatalog';
import { FormulaMonthPanel } from './FormulaMonthPanel';
import { useIsDarkTheme } from './useIsDarkTheme';

type BadgePickerState = {
  view: FormulaBadgeClick['view'];
  anchorRect: DOMRect;
  from: number;
  to: number;
  label: string;
};

type Picker =
  | ({ kind: 'query' } & BadgePickerState)
  | ({ kind: 'dimension' } & BadgePickerState)
  | ({
      kind: 'timeframe';
      month: string;
      format: MonthYearFormat;
    } & BadgePickerState)
  | ({ kind: 'category'; selectedCategoryIds: string[] } & BadgePickerState);

// Blend CodeMirror's light/dark base themes into web-next's surfaces.
const appTheme = EditorView.theme({
  '&': { backgroundColor: 'var(--color-canvas)', color: 'var(--color-ink)' },
  '&.cm-focused': { outline: 'none' },
  '.cm-gutters': {
    backgroundColor: 'var(--color-canvas)',
    color: 'var(--color-ink-faint)',
    borderRight: '1px solid var(--color-line)',
  },
  '.cm-activeLine': {
    backgroundColor: 'color-mix(in srgb, var(--color-primary) 6%, transparent)',
  },
  '.cm-cursor': { borderLeftColor: 'var(--color-ink)' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection':
    {
      backgroundColor:
        'color-mix(in srgb, var(--color-primary) 22%, transparent) !important',
    },
  '.cm-content': { padding: '6px 0' },
  '.cm-line': { padding: '0 8px' },
});

/** Replaces a badge's quoted argument in the document with `"next"`. */
function writeBadgeValue(p: BadgePickerState, next: string) {
  const replacement = `"${next}"`;
  p.view.dispatch({
    changes: { from: p.from, to: p.to, insert: replacement },
    selection: { anchor: p.from + replacement.length },
  });
  p.view.focus();
}

/**
 * Actual's CodeMirror formula editor: Excel-style highlighting, autocomplete
 * with function docs, hover help and clickable badges for query names,
 * BUDGET_QUERY dimensions, categories and timeframes.
 */
export function FormulaEditor({
  value,
  onChange,
  mode,
  height = '100%',
  disabled = false,
  queries,
  variables,
  categoryBadges,
  singleLine = false,
  showLineNumbers = true,
  ariaLabel,
  onCreateEditor,
}: {
  value: string;
  onChange: (value: string) => void;
  mode: FormulaMode;
  height?: string;
  disabled?: boolean;
  queries?: Record<string, unknown>;
  variables?: Record<string, number | string>;
  categoryBadges?: Record<string, string>;
  singleLine?: boolean;
  showLineNumbers?: boolean;
  ariaLabel?: string;
  onCreateEditor?: (view: EditorView) => void;
}) {
  const isDark = useIsDarkTheme();
  const [picker, setPicker] = useState<Picker | null>(null);
  const suppressUntil = useRef(0);
  // Stable click handler for CodeMirror's badge widgets; it forwards to the
  // latest openBadgePicker so the extensions don't rebuild on every render.
  const openRef = useRef<((details: FormulaBadgeClick) => void) | null>(null);
  const [onBadgeClick] = useState(
    () => (details: FormulaBadgeClick) => openRef.current?.(details),
  );
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const openBadgePicker = (details: FormulaBadgeClick) => {
    if (Date.now() < suppressUntil.current) return;
    const base = {
      view: details.view,
      anchorRect: details.anchorRect,
      from: details.from,
      to: details.to,
      label: details.label,
    };
    switch (details.variant) {
      case 'query-name':
        setPicker({ kind: 'query', ...base });
        return;
      case 'budget-dimension':
        setPicker({ kind: 'dimension', ...base });
        return;
      case 'budget-category-list':
        setPicker({
          kind: 'category',
          ...base,
          selectedCategoryIds: details.categories?.map(c => c.id) ?? [],
        });
        return;
      case 'budget-timeframe': {
        const parsed = parseMonthYear(details.label);
        setPicker({
          kind: 'timeframe',
          ...base,
          month: parsed?.month ?? new Date().toISOString().slice(0, 7),
          format: parsed?.format ?? 'year-month',
        });
        return;
      }
      default:
        setPicker(null);
    }
  };
  useEffect(() => {
    openRef.current = openBadgePicker;
  });

  const replaceBadgeValue = (p: BadgePickerState, next: string) => {
    writeBadgeValue(p, next);
    suppressUntil.current = Date.now() + 300;
    setPicker(null);
  };
  const applyCategories = () => {
    if (picker?.kind !== 'category') return;
    replaceBadgeValue(picker, picker.selectedCategoryIds.join(', '));
  };

  // Close on outside click (applying a category selection) and on Escape.
  useEffect(() => {
    if (!picker) return;
    const onMouseDown = (event: MouseEvent) => {
      if (
        event.target instanceof Node &&
        popoverRef.current?.contains(event.target)
      ) {
        return;
      }
      if (picker.kind === 'category') {
        writeBadgeValue(picker, picker.selectedCategoryIds.join(', '));
        suppressUntil.current = Date.now() + 300;
      }
      setPicker(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setPicker(null);
        picker.view.focus();
      }
    };
    document.addEventListener('mousedown', onMouseDown, true);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', onMouseDown, true);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [picker]);

  const extensions = [
    ...(singleLine
      ? [
          EditorState.transactionFilter.of(tr =>
            tr.newDoc.lines > 1
              ? [
                  tr,
                  {
                    changes: {
                      from: 0,
                      to: tr.newDoc.length,
                      insert: tr.newDoc.sliceString(0, undefined, ' '),
                    },
                    sequential: true,
                  },
                ]
              : [tr],
          ),
        ]
      : []),
    ...excelFormulaExtension(
      mode,
      queries,
      isDark,
      variables,
      onBadgeClick,
      categoryBadges,
    ),
    appTheme,
    EditorView.darkTheme.of(isDark),
    EditorView.lineWrapping,
    EditorView.editable.of(!disabled),
    ...(ariaLabel
      ? [EditorView.contentAttributes.of({ 'aria-label': ariaLabel })]
      : []),
    // Must come late + highest precedence so Tab accepts an open completion.
    autocompleteTabAcceptHighest,
  ];

  return (
    <>
      <CodeMirror
        value={value}
        height={height}
        // No bundled light/dark theme (oneDark's grey would override the
        // app's input colours); appTheme + darkTheme below style the editor.
        theme="none"
        extensions={extensions}
        onChange={onChange}
        editable={!disabled}
        onCreateEditor={onCreateEditor}
        basicSetup={{
          lineNumbers: showLineNumbers,
          foldGutter: false,
          highlightActiveLine: !singleLine,
          highlightActiveLineGutter: false,
        }}
        style={{ fontSize: '14px', height }}
      />
      {picker?.kind === 'query' && queries && (
        <FormulaBadgeMenu
          anchorRect={picker.anchorRect}
          minWidth={240}
          popoverRef={popoverRef}
        >
          {Object.keys(queries).map(name => (
            <FormulaBadgeOption
              key={name}
              selected={name === picker.label}
              onClick={() => replaceBadgeValue(picker, name)}
            >
              {name}
            </FormulaBadgeOption>
          ))}
        </FormulaBadgeMenu>
      )}
      {picker?.kind === 'dimension' && (
        <FormulaBadgeMenu
          anchorRect={picker.anchorRect}
          minWidth={180}
          popoverRef={popoverRef}
        >
          {budgetQueryDimensions.map(dimension => (
            <FormulaBadgeOption
              key={dimension}
              selected={dimension === picker.label}
              onClick={() => replaceBadgeValue(picker, dimension)}
            >
              {dimension}
            </FormulaBadgeOption>
          ))}
        </FormulaBadgeMenu>
      )}
      {picker?.kind === 'category' && categoryBadges && (
        <FormulaBadgeMenu
          anchorRect={picker.anchorRect}
          minWidth={280}
          popoverRef={popoverRef}
          scrollable={false}
        >
          <div className="max-h-[220px] overflow-y-auto p-1">
            {Object.entries(categoryBadges).map(([id, label]) => (
              <FormulaBadgeOption
                key={id}
                selected={picker.selectedCategoryIds.includes(id)}
                onClick={() =>
                  setPicker({
                    ...picker,
                    selectedCategoryIds: picker.selectedCategoryIds.includes(id)
                      ? picker.selectedCategoryIds.filter(c => c !== id)
                      : [...picker.selectedCategoryIds, id],
                  })
                }
              >
                {label}
              </FormulaBadgeOption>
            ))}
          </div>
          <div className="flex justify-end gap-2 border-t border-line p-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPicker(null)}
            >
              <Trans>Cancel</Trans>
            </Button>
            <Button size="sm" onClick={applyCategories}>
              <Trans>Apply</Trans>
            </Button>
          </div>
        </FormulaBadgeMenu>
      )}
      {picker?.kind === 'timeframe' && (
        <FormulaBadgeMenu
          anchorRect={picker.anchorRect}
          minWidth={260}
          popoverRef={popoverRef}
          scrollable={false}
        >
          <FormulaMonthPanel
            value={picker.month}
            onSelect={month =>
              replaceBadgeValue(picker, formatMonthYear(month, picker.format))
            }
          />
        </FormulaBadgeMenu>
      )}
    </>
  );
}
