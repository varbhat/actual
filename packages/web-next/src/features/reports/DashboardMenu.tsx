import { Trans, useTranslation } from 'react-i18next';

import type { DashboardPageEntity } from '@actual-app/core/types/models';
import { MoreHorizontal } from 'lucide-react';

import { IconButton } from '#components/ui/IconButton';
import { Menu, MenuDivider } from '#components/ui/Menu';
import { MenuItem } from '#components/ui/MenuItem';
import { toast } from '#components/ui/Toast';

import {
  useCustomReports,
  useDashboardActions,
  useDashboardPages,
} from './dashboard';
import type { Widget } from './dashboard';

export function DashboardMenu({
  page,
  widgets,
  onRename,
  onDeleted,
}: {
  page: DashboardPageEntity;
  widgets: Widget[];
  onRename: () => void;
  onDeleted: (nextId: string) => void;
}) {
  const { t } = useTranslation();
  const actions = useDashboardActions();
  const { data: pages = [] } = useDashboardPages();
  const { data: reports = [] } = useCustomReports();
  const index = pages.findIndex(p => p.id === page.id);

  const exportJson = async () => {
    const data = {
      version: 1,
      widgets: widgets.map(w => ({
        ...w,
        id: undefined,
        tombstone: undefined,
        meta:
          w.type === 'custom-report'
            ? reports.find(r => r.id === w.meta.id)
            : w.meta,
      })),
    };
    await globalThis.Actual.saveFile(
      JSON.stringify(data, null, 2),
      'dashboard.json',
      t('Export dashboard'),
    );
  };

  const importJson = async () => {
    const [filePath] =
      (await globalThis.Actual.openFileDialog({
        properties: ['openFile'],
        filters: [{ name: 'JSON', extensions: ['json'] }],
      })) ?? [];
    if (!filePath) return;
    actions.importDashboard.mutate(
      { filePath, dashboardPageId: page.id },
      {
        onSuccess: res => {
          const r = res as { status?: string; error?: string } | undefined;
          if (r?.error) {
            toast(t('Failed to import: {{error}}', { error: r.error }), {
              tone: 'error',
            });
          } else {
            toast(t('Dashboard imported'), { tone: 'success' });
          }
        },
      },
    );
  };

  return (
    <Menu
      position="bottom-end"
      width={220}
      target={
        <IconButton label={t('Dashboard menu')}>
          <MoreHorizontal className="size-5" />
        </IconButton>
      }
    >
      <MenuItem onClick={onRename}>
        <Trans>Rename dashboard</Trans>
      </MenuItem>
      <MenuItem
        disabled={index <= 0}
        onClick={() =>
          actions.movePage.mutate({
            id: page.id,
            targetId: pages[index - 1].id,
          })
        }
      >
        <Trans>Move left</Trans>
      </MenuItem>
      <MenuItem
        disabled={index < 0 || index >= pages.length - 1}
        onClick={() =>
          actions.movePage.mutate({
            id: page.id,
            // `dashboard-move` inserts before the target: skip one ahead.
            targetId: pages[index + 2]?.id ?? null,
          })
        }
      >
        <Trans>Move right</Trans>
      </MenuItem>
      <MenuDivider />
      <MenuItem onClick={() => void importJson()}>
        <Trans>Import</Trans>
      </MenuItem>
      <MenuItem onClick={() => void exportJson()}>
        <Trans>Export</Trans>
      </MenuItem>
      <MenuItem onClick={() => actions.resetPage.mutate(page.id)}>
        <Trans>Reset to default</Trans>
      </MenuItem>
      <MenuDivider />
      <MenuItem
        danger
        disabled={pages.length <= 1}
        onClick={() => {
          const next = pages.find(p => p.id !== page.id);
          actions.deletePage.mutate(page.id, {
            onSuccess: () => next && onDeleted(next.id),
          });
        }}
      >
        <Trans>Delete dashboard</Trans>
      </MenuItem>
    </Menu>
  );
}
