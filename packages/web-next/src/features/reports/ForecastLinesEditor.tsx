import { Trans, useTranslation } from 'react-i18next';

import type { ForecastSeries } from '@actual-app/core/types/models';
import { Plus, Trash2 } from 'lucide-react';
import { v4 as uuid } from 'uuid';

import { seriesPalette } from '#components/charts/palette';
import { FilterBar } from '#components/filters/FilterBar';
import { Button } from '#components/ui/Button';
import { useAccounts } from '#lib/data';

import { CheckList } from './CheckList';
import { MAX_FORECAST_SERIES } from './useForecast';

/** Actual's forecast line editor: each line has a name, accounts and filters. */
export function ForecastLinesEditor({
  series,
  onChange,
}: {
  series: ForecastSeries[];
  onChange: (series: ForecastSeries[] | undefined) => void;
}) {
  const { t } = useTranslation();
  const { data: accounts = [] } = useAccounts();
  const open = accounts.filter(a => !a.closed);
  const update = (id: string, patch: Partial<ForecastSeries>) =>
    onChange(series.map(l => (l.id === id ? { ...l, ...patch } : l)));
  return (
    <div id="forecast-series-editor" className="space-y-2">
      {series.map((line, i) => (
        <div
          key={line.id}
          className="flex flex-wrap items-center gap-2 rounded-lg border border-line p-2"
        >
          <span
            aria-hidden
            className="size-3 shrink-0 rounded-full"
            style={{ background: seriesPalette[i % seriesPalette.length] }}
          />
          <input
            aria-label={t('Line name')}
            value={line.name}
            placeholder={t('Line {{number}}', { number: i + 1 })}
            onChange={e => update(line.id, { name: e.target.value })}
            className="h-8 w-40 rounded-lg border border-line-strong bg-canvas px-2 text-[13px]"
          />
          <span className="w-56">
            <CheckList
              label={t('accounts')}
              items={open}
              selected={line.accounts ?? open.map(a => a.id)}
              onChange={ids =>
                update(line.id, {
                  accounts: ids.length === open.length ? undefined : ids,
                })
              }
            />
          </span>
          <FilterBar
            conditions={line.conditions}
            conditionsOp={line.conditionsOp}
            onChange={(conditions, conditionsOp) =>
              update(line.id, { conditions, conditionsOp })
            }
          />
          <button
            type="button"
            aria-label={t('Remove {{name}}', {
              name: line.name || t('Line {{number}}', { number: i + 1 }),
            })}
            onClick={() => {
              const next = series.filter(l => l.id !== line.id);
              onChange(next.length ? next : undefined);
            }}
            className="ml-auto rounded p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      ))}
      <div className="flex items-center gap-3">
        <Button
          size="sm"
          icon={<Plus className="size-4" />}
          disabled={series.length >= MAX_FORECAST_SERIES}
          onClick={() =>
            onChange([
              ...series,
              {
                id: uuid(),
                name: t('Line {{number}}', { number: series.length + 1 }),
                conditions: [],
                conditionsOp: 'and',
              },
            ])
          }
        >
          <Trans>Add line</Trans>
        </Button>
        <span className="text-[12px] text-ink-muted">
          <Trans>
            Compare up to four lines. To combine accounts, select them in one
            line.
          </Trans>
        </span>
      </div>
    </div>
  );
}
