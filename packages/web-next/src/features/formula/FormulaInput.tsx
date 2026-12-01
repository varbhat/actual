import { lazy, Suspense, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { EditorView } from '@codemirror/view';
import { BookOpen } from 'lucide-react';

import { cn } from '#components/ui/cn';
import { inputClass } from '#components/ui/inputClass';
import { Popover } from '#components/ui/Popover';
import { Tooltip } from '#components/ui/Tooltip';

import { getRuleFormulaFields } from './formulaCatalog';
import { FunctionReference } from './FunctionReference';

const FormulaEditor = lazy(() =>
  import('./FormulaEditor').then(m => ({ default: m.FormulaEditor })),
);

/**
 * One-line formula field for rule actions (desktop's FormulaActionEditor):
 * the CodeMirror formula editor in transaction mode, plus a function/field
 * reference popover.
 */
export function FormulaInput({
  value,
  onChange,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const view = useRef<EditorView | null>(null);
  const insert = (text: string) => {
    setOpen(false);
    const v = view.current;
    if (!v) {
      onChange(value + text);
      return;
    }
    v.dispatch(v.state.replaceSelection(text));
    requestAnimationFrame(() => v.focus());
  };
  return (
    <span className="flex min-w-0 flex-1 gap-1">
      <span
        className={cn(
          inputClass,
          'block h-auto min-h-8 min-w-0 flex-1 overflow-hidden p-0 focus-within:border-primary',
          value && !value.startsWith('=') && 'border-danger',
        )}
      >
        <Suspense fallback={<span className="block h-8" />}>
          <FormulaEditor
            value={value}
            onChange={next => onChange(next.replace(/[\r\n]+/g, ' '))}
            mode="transaction"
            singleLine
            showLineNumbers={false}
            height="auto"
            ariaLabel={ariaLabel}
            onCreateEditor={v => {
              view.current = v;
            }}
          />
        </Suspense>
      </span>
      <Popover
        opened={open}
        onChange={setOpen}
        width={340}
        position="bottom-end"
        target={
          <Tooltip label={t('Functions and fields')}>
            <button
              type="button"

              aria-label={t('Functions and fields')}
              onClick={() => setOpen(o => !o)}
              className="rounded-lg px-1.5 text-primary hover:bg-primary-soft"
            >
              <BookOpen className="size-4" />
            </button>
          </Tooltip>
        }
      >
        <div className="flex h-80 flex-col">
          <FunctionReference
            mode="transaction"
            onInsert={insert}
            extra={getRuleFormulaFields()}
          />
        </div>
      </Popover>
    </span>
  );
}
