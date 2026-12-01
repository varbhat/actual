import type { ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Delete } from 'lucide-react';

import { cn } from '#components/ui/cn';

const ROWS = [
  ['7', '8', '9', '÷'],
  ['4', '5', '6', '×'],
  ['1', '2', '3', '−'],
  ['clear', '0', 'back', '+'],
];

/** YNAB app calculator keypad (Actual's mobile calculator). */
export function Keypad({
  onKey,
  onDone,
  extra,
}: {
  onKey: (key: string) => void;
  onDone: () => void;
  extra?: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <div className="border-t border-line bg-surface px-2 pt-2 pb-[max(8px,env(safe-area-inset-bottom))]">
      {extra && <div className="mb-2 flex gap-2 px-1">{extra}</div>}
      <div className="grid grid-cols-[repeat(4,1fr)_88px] gap-1.5">
        {ROWS.map((row, r) => (
          <div key={r} className="contents">
            {row.map(k => (
              <button
                key={k}
                type="button"
                aria-label={
                  k === 'clear' ? t('Clear') : k === 'back' ? t('Backspace') : k
                }
                onClick={() => onKey(k)}
                className={cn(
                  'h-12 rounded-xl text-xl font-semibold active:bg-surface-2',
                  /\d/.test(k) ? 'bg-card' : 'bg-primary-soft text-primary',
                )}
              >
                {k === 'back' ? (
                  <Delete className="mx-auto size-5" />
                ) : k === 'clear' ? (
                  '⊗'
                ) : (
                  k
                )}
              </button>
            ))}
            {r === 0 && (
              <button
                type="button"
                onClick={() => onKey('=')}
                className="h-12 rounded-xl bg-primary-soft text-xl font-semibold text-primary"
              >
                =
              </button>
            )}
            {r === 1 && (
              <button
                type="button"
                onClick={onDone}
                className="row-span-3 rounded-xl bg-primary text-[15px] font-bold text-white"
              >
                <Trans>Done</Trans>
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
