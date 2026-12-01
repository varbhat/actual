import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// Actual's saved filters (transaction_filters): choose, save, update, rename, delete.
import type {
  RuleConditionEntity,
  TransactionFilterEntity,
} from '@actual-app/core/types/models';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bookmark } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { Menu, MenuDivider, MenuLabel } from '#components/ui/Menu';
import { MenuItem } from '#components/ui/MenuItem';
import { Popover } from '#components/ui/Popover';
import { TextInput } from '#components/ui/TextInput';
import { toast } from '#components/ui/Toast';
import { q, runQuery, send, sendChecked } from '#lib/backend';

export function SavedFiltersMenu({
  conditions,
  conditionsOp,
  current,
  onApply,
}: {
  conditions: RuleConditionEntity[];
  conditionsOp: 'and' | 'or';
  current: TransactionFilterEntity | null;
  onApply: (f: TransactionFilterEntity | null) => void;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: filters = [] } = useQuery({
    queryKey: ['transaction_filters'],
    queryFn: () =>
      runQuery<TransactionFilterEntity[]>(
        q('transaction_filters').filter({ tombstone: false }).select('*'),
      ),
  });
  const [naming, setNaming] = useState<'new' | 'rename' | null>(null);
  const [name, setName] = useState('');
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ['transaction_filters'] });
  const modified =
    !!current &&
    JSON.stringify({ c: current.conditions, o: current.conditionsOp }) !==
      JSON.stringify({ c: conditions, o: conditionsOp });
  const submit = async () => {
    if (!name.trim()) return;
    try {
      if (naming === 'new') {
        const id = (await sendChecked('filter-create', {
          state: { name: name.trim(), conditions, conditionsOp },
        } as never)) as string;
        onApply({
          id,
          name: name.trim(),
          conditions,
          conditionsOp,
          tombstone: false,
        });
      } else if (current) {
        await sendChecked('filter-update', {
          state: { ...current, name: name.trim(), conditions, conditionsOp },
        } as never);
        onApply({ ...current, name: name.trim(), conditions, conditionsOp });
      }
      await refresh();
      setNaming(null);
    } catch (e) {
      toast(String((e as Error).message), { tone: 'error' });
    }
  };
  if (!filters.length && !conditions.length) return null;
  return (
    <Popover
      opened={naming != null}
      onChange={o => !o && setNaming(null)}
      width={260}
      target={
        <span>
          <Menu
            width={240}
            target={
              <button
                type="button"
                className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2 text-[12px] font-semibold text-primary hover:bg-primary-soft"
              >
                <Bookmark className="size-3.5" />
                {current ? current.name : <Trans>Saved filters</Trans>}
                {modified && (
                  <span className="font-normal text-ink-muted">
                    {t('(modified)')}
                  </span>
                )}
              </button>
            }
          >
            {conditions.length > 0 && (
              <MenuItem
                onClick={() => {
                  setName('');
                  setNaming('new');
                }}
              >
                <Trans>Save new filter</Trans>
              </MenuItem>
            )}
            {current && modified && (
              <MenuItem
                onClick={async () => {
                  await sendChecked('filter-update', {
                    state: { ...current, conditions, conditionsOp },
                  } as never);
                  await refresh();
                  onApply({ ...current, conditions, conditionsOp });
                }}
              >
                <Trans>Update filter</Trans>
              </MenuItem>
            )}
            {current && modified && (
              <MenuItem onClick={() => onApply(current)}>
                <Trans>Reload filter</Trans>
              </MenuItem>
            )}
            {current && (
              <MenuItem
                onClick={() => {
                  setName(current.name);
                  setNaming('rename');
                }}
              >
                <Trans>Rename filter</Trans>
              </MenuItem>
            )}
            {current && (
              <MenuItem
                danger
                onClick={async () => {
                  await send('filter-delete', current.id);
                  await refresh();
                  onApply(null);
                }}
              >
                <Trans>Delete filter</Trans>
              </MenuItem>
            )}
            {conditions.length > 0 && (
              <MenuItem onClick={() => onApply(null)}>
                <Trans>Clear all conditions</Trans>
              </MenuItem>
            )}
            {filters.length > 0 && (
              <>
                <MenuDivider />
                <MenuLabel>
                  <Trans>Saved filters</Trans>
                </MenuLabel>
                {filters.map(f => (
                  <MenuItem key={f.id} onClick={() => onApply(f)}>
                    {f.name}
                  </MenuItem>
                ))}
              </>
            )}
          </Menu>
        </span>
      }
    >
      <form
        className="space-y-2"
        onSubmit={e => {
          e.preventDefault();
          void submit();
        }}
      >
        <TextInput
          aria-label={t('Filter name')}
          placeholder={t('Filter name')}
          value={name}
          onChange={e => setName(e.target.value)}
        />
        <div className="flex justify-end gap-2">
          <Button size="sm" onClick={() => setNaming(null)}>
            <Trans>Cancel</Trans>
          </Button>
          <Button size="sm" variant="primary" type="submit">
            <Trans>Save</Trans>
          </Button>
        </div>
      </form>
    </Popover>
  );
}
