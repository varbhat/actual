import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { CustomReportEntity } from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { Menu, MenuDivider, MenuLabel } from '#components/ui/Menu';
import { MenuItem } from '#components/ui/MenuItem';
import { Popover } from '#components/ui/Popover';
import { TextInput } from '#components/ui/TextInput';
import { toast } from '#components/ui/Toast';
import { send } from '#lib/backend';

import { useCustomReports } from './dashboard';

/** Save / rename / delete / choose saved custom reports. */
export function CustomReportSaveMenu({
  report,
  saved,
  onSaved,
  onChoose,
  onRevert,
}: {
  report: CustomReportEntity;
  saved: CustomReportEntity | undefined;
  onSaved: (r: CustomReportEntity) => void;
  onChoose: (id: string | null) => void;
  onRevert: () => void;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: reports = [] } = useCustomReports();
  const [naming, setNaming] = useState<'new' | 'rename' | null>(null);
  const [name, setName] = useState('');
  const modified =
    !!saved &&
    JSON.stringify({ ...saved, tombstone: undefined }) !==
      JSON.stringify({ ...report, tombstone: undefined });
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ['custom_reports'] });

  const submitName = async () => {
    if (!name.trim()) return;
    try {
      if (naming === 'new') {
        const id = (await send('report/create', {
          ...report,
          name: name.trim(),
        })) as string;
        onSaved({ ...report, id, name: name.trim() });
      } else {
        await send('report/update', { ...report, name: name.trim() });
        onSaved({ ...report, name: name.trim() });
      }
      await refresh();
      setNaming(null);
    } catch (e) {
      toast(String((e as Error).message), { tone: 'error' });
    }
  };

  return (
    <Popover
      opened={naming != null}
      onChange={o => !o && setNaming(null)}
      width={280}
      position="bottom-end"
      target={
        <span>
          <Menu
            position="bottom-end"
            width={240}
            target={
              <Button size="sm" variant="secondary">
                {saved ? saved.name : t('Unsaved report')}
                {modified && (
                  <span className="text-ink-muted">{t('(modified)')}</span>
                )}
                <ChevronDown className="size-4" />
              </Button>
            }
          >
            {saved && modified && (
              <MenuItem
                onClick={() =>
                  void send('report/update', report).then(async () => {
                    await refresh();
                    onSaved(report);
                  })
                }
              >
                <Trans>Update report</Trans>
              </MenuItem>
            )}
            <MenuItem
              onClick={() => {
                setName('');
                setNaming('new');
              }}
            >
              <Trans>Save new report</Trans>
            </MenuItem>
            {saved && (
              <MenuItem
                onClick={() => {
                  setName(saved.name);
                  setNaming('rename');
                }}
              >
                <Trans>Rename report</Trans>
              </MenuItem>
            )}
            {saved && modified && (
              <MenuItem onClick={onRevert}>
                <Trans>Revert changes</Trans>
              </MenuItem>
            )}
            {saved && (
              <MenuItem
                danger
                onClick={() =>
                  void send('report/delete', saved.id).then(async () => {
                    await refresh();
                    onChoose(null);
                  })
                }
              >
                <Trans>Delete report</Trans>
              </MenuItem>
            )}
            {reports.length > 0 && (
              <>
                <MenuDivider />
                <MenuLabel>
                  <Trans>Choose report</Trans>
                </MenuLabel>
                {reports.map(r => (
                  <MenuItem key={r.id} onClick={() => onChoose(r.id)}>
                    {r.name}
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
          void submitName();
        }}
      >
        <TextInput
          autoFocus
          aria-label={t('Report name')}
          placeholder={t('Report name')}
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
