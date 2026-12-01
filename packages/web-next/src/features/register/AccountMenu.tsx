import { Trans, useTranslation } from 'react-i18next';

import type { AccountEntity } from '@actual-app/core/types/models';
import { Pencil } from 'lucide-react';

import { IconButton } from '#components/ui/IconButton';
import { Menu, MenuDivider } from '#components/ui/Menu';
import { MenuItem } from '#components/ui/MenuItem';

export function AccountMenu({
  account,
  onRename,
  onNotes,
  onExport,
  onClose,
  onReopen,
  onImport,
  onGroup,
  onBankSync,
  chartShown,
  onToggleChart,
}: {
  account: AccountEntity;
  onRename: () => void;
  onNotes: () => void;
  onExport: () => void;
  onClose: () => void;
  onReopen: () => void;
  onImport: () => void;
  onGroup: () => void;
  onBankSync: () => void;
  chartShown: boolean;
  onToggleChart: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Menu
      position="bottom-end"
      width={230}
      target={
        <IconButton
          label={t('Edit account')}
          className="bg-primary-soft text-primary hover:bg-primary-soft-hover"
        >
          <Pencil className="size-4" />
        </IconButton>
      }
    >
      <MenuItem onClick={onRename}>
        <Trans>Rename account</Trans>
      </MenuItem>
      <MenuItem onClick={onNotes}>
        <Trans>Edit notes</Trans>
      </MenuItem>
      <MenuItem onClick={onImport}>
        <Trans>Import transactions</Trans>
      </MenuItem>
      <MenuItem onClick={onExport}>
        <Trans>Export transactions</Trans>
      </MenuItem>
      <MenuItem onClick={onToggleChart}>
        {chartShown ? (
          <Trans>Hide balance chart</Trans>
        ) : (
          <Trans>Show balance chart</Trans>
        )}
      </MenuItem>
      <MenuItem onClick={onGroup}>
        <Trans>Set account group…</Trans>
      </MenuItem>
      <MenuItem onClick={onBankSync}>
        {account.account_sync_source ? (
          <Trans>Unlink account</Trans>
        ) : (
          <Trans>Link account</Trans>
        )}
      </MenuItem>
      <MenuDivider />
      {account.closed ? (
        <MenuItem onClick={onReopen}>
          <Trans>Reopen account</Trans>
        </MenuItem>
      ) : (
        <MenuItem danger onClick={onClose}>
          <Trans>Close account</Trans>
        </MenuItem>
      )}
    </Menu>
  );
}
