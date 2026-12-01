import { Trans, useTranslation } from 'react-i18next';

import { CirclePlus, X } from 'lucide-react';

import { cn } from '#components/ui/cn';
import type { Lookups } from '#features/register/useLookups';
import { formatMoney, formatMoneyForEdit } from '#lib/format';

export type MobileSplit = {
  id?: string;
  category: string | null;
  text: string;
};

/** Split lines in the phone editor: category + amount per line, remaining to assign. */
export function SplitRows({
  splits,
  remaining,
  lookups,
  onChange,
  onPickCategory,
}: {
  splits: MobileSplit[];
  remaining: number;
  lookups: Lookups;
  onChange: (next: MobileSplit[]) => void;
  onPickCategory: (index: number) => void;
}) {
  const { t } = useTranslation();
  return (
    <section className="mx-3 mt-3 overflow-hidden rounded-2xl bg-card shadow-sm">
      {splits.map((s, i) => (
        <div
          key={s.id ?? `new-${i}`}
          className="flex items-center gap-2 border-b border-line px-3 py-2"
        >
          <button
            type="button"
            onClick={() => onPickCategory(i)}
            className="min-w-0 flex-1 truncate text-left text-[15px]"
          >
            {s.category ? (
              lookups.categories.get(s.category)?.name
            ) : (
              <span className="text-ink-faint">
                <Trans>Choose category</Trans>
              </span>
            )}
          </button>
          <input
            inputMode="decimal"
            aria-label={t('Split {{n}} amount', { n: i + 1 })}
            value={s.text}
            onChange={e =>
              onChange(
                splits.map((x, j) =>
                  j === i ? { ...x, text: e.target.value } : x,
                ),
              )
            }
            className="w-28 rounded-lg border border-line px-2 py-1 text-right tabular-nums outline-none focus:border-primary"
          />
          <button
            type="button"
            aria-label={t('Remove split')}
            onClick={() => onChange(splits.filter((_, j) => j !== i))}
            className="rounded-full p-1 text-ink-muted"
          >
            <X className="size-4" />
          </button>
        </div>
      ))}
      <div className="flex items-center justify-between px-4 py-2.5 text-[14px]">
        <button
          type="button"
          onClick={() =>
            onChange([
              ...splits,
              {
                category: null,
                text: remaining ? formatMoneyForEdit(Math.abs(remaining)) : '',
              },
            ])
          }
          className="flex items-center gap-1.5 font-semibold text-primary"
        >
          <CirclePlus className="size-4" /> <Trans>Add split</Trans>
        </button>
        <span
          className={cn(
            'tabular-nums',
            remaining ? 'font-semibold text-danger' : 'text-ink-muted',
          )}
        >
          {t('Remaining: {{amount}}', {
            amount: formatMoney(Math.abs(remaining)),
          })}
        </span>
      </div>
    </section>
  );
}
