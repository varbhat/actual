import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import * as monthUtils from '@actual-app/core/shared/months';
import { Plus, Trash2 } from 'lucide-react';

import { FilterBar } from '#components/filters/FilterBar';
import { Button } from '#components/ui/Button';
import { toast } from '#components/ui/Toast';
import { useEarliestMonth } from '#features/reports/dashboard';
import { RangePicker } from '#features/reports/RangePicker';

import { QueryConfigActions } from './QueryConfigActions';
import type { QueryConfig } from './queryConfigJson';
import { calculateTimeRange } from './timeRange';

export type { QueryConfig };

/** Actual's "Query Definitions": named transaction queries used as QUERY("name"). */
export function QueryManager({
  queries,
  onChange,
}: {
  queries: Record<string, QueryConfig>;
  onChange: (queries: Record<string, QueryConfig>) => void;
}) {
  const { t } = useTranslation();
  const { data: earliest } = useEarliestMonth();
  const [name, setName] = useState('');
  const add = () => {
    const n = name.trim();
    if (!n) return;
    if (queries[n]) {
      toast(t('Query with this name already exists'), { tone: 'error' });
      return;
    }
    // Same default as Actual: this month so far, sliding.
    onChange({
      ...queries,
      [n]: {
        conditions: [],
        conditionsOp: 'and',
        timeFrame: {
          start: monthUtils.firstDayOfMonth(monthUtils.currentDay()),
          end: monthUtils.currentDay(),
          mode: 'sliding-window',
        },
      },
    });
    setName('');
  };
  return (
    <div className="space-y-3">
      <div className="space-y-0.5">
        <h2 className="text-[15px] font-bold">
          <Trans>Query definitions</Trans>
        </h2>
        <p className="text-[12px] text-ink-muted">
          <Trans>Use them in formulas as QUERY("name").</Trans>
        </p>
      </div>
      {Object.entries(queries).map(([key, config]) => {
        const [start, end] = calculateTimeRange(config.timeFrame);
        return (
          <div
            key={key}
            className="space-y-2 rounded-lg border border-line p-3"
          >
            <div className="flex items-center gap-2">
              <code className="truncate rounded bg-surface px-1.5 py-0.5 text-[12px] font-semibold">
                QUERY("{key}")
              </code>
              <span className="ml-auto flex items-center">
                <QueryConfigActions
                  config={config}
                  onImport={imported =>
                    onChange({ ...queries, [key]: imported })
                  }
                />
              </span>
              <button
                type="button"
                aria-label={t('Remove query {{name}}', { name: key })}
                onClick={() => {
                  const next = { ...queries };
                  delete next[key];
                  onChange(next);
                }}
                className="rounded p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <RangePicker
                value={config.timeFrame}
                range={{ start: start.slice(0, 7), end: end.slice(0, 7) }}
                earliest={earliest ?? ''}
                onChange={timeFrame =>
                  onChange({ ...queries, [key]: { ...config, timeFrame } })
                }
              />
              <FilterBar
                conditions={config.conditions ?? []}
                conditionsOp={config.conditionsOp ?? 'and'}
                onChange={(conditions, conditionsOp) =>
                  onChange({
                    ...queries,
                    [key]: { ...config, conditions, conditionsOp },
                  })
                }
              />
            </div>
          </div>
        );
      })}
      <form
        className="flex items-center gap-2"
        onSubmit={e => {
          e.preventDefault();
          add();
        }}
      >
        <input
          aria-label={t('New query name')}
          placeholder={t('Query name')}
          value={name}
          onChange={e => setName(e.target.value)}
          className="h-8 min-w-0 flex-1 rounded-lg border border-line-strong bg-canvas px-2 text-[13px]"
        />
        <Button
          size="sm"
          type="submit"
          icon={<Plus className="size-4" />}
          disabled={!name.trim()}
        >
          <Trans>Add query</Trans>
        </Button>
      </form>
    </div>
  );
}
