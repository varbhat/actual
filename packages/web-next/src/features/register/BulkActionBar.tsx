import { Trans, useTranslation } from 'react-i18next';

// Floating dark action bar shown while transactions are selected (YNAB).
import {
  CircleCheck,
  Copy,
  FolderInput,
  MoreHorizontal,
  Tags,
  Trash2,
  X,
} from 'lucide-react';

import { Menu, MenuDivider } from '#components/ui/Menu';
import { MenuItem } from '#components/ui/MenuItem';
import { Tooltip } from '#components/ui/Tooltip';

import type { BulkField } from './BulkEditDialog';

export function BulkActionBar({
  count,
  allCleared,
  onClear,
  onToggleCleared,
  onEdit,
  onDuplicate,
  onDelete,
  onRunRules,
  onMerge,
  onMakeTransfer,
  onUnsplit,
  onShow,
  onCreateRule,
  onMakeSplit,
  onLinkSchedule,
  onUnlinkSchedule,
  onViewSchedule,
}: {
  count: number;
  allCleared: boolean;
  onClear: () => void;
  onToggleCleared: () => void;
  onEdit: (field: BulkField) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onRunRules: () => void;
  onMerge?: () => void;
  onMakeTransfer?: () => void;
  onUnsplit?: () => void;
  onShow: () => void;
  onCreateRule: () => void;
  onMakeSplit?: () => void;
  onLinkSchedule?: () => void;
  onUnlinkSchedule?: () => void;
  onViewSchedule?: () => void;
}) {
  const { t } = useTranslation();
  const item =
    'flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium hover:bg-white/10';
  return (
    <div
      role="toolbar"
      aria-label={t('Selected transactions')}
      data-selection-bar
      className="absolute bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-0.5 rounded-xl bg-[#1d1e3e] px-1.5 py-1 text-white shadow-bar"
    >
      <button
        type="button"
        onClick={onClear}
        className={item}
        aria-label={t('Clear selection')}
      >
        <X className="size-4" />{' '}
        {count === 1
          ? t('1 transaction')
          : t('{{count}} transactions', { count })}
      </button>
      <span className="mx-1 h-5 w-px bg-white/20" />
      <Tooltip label={t('Categorize (C)')}>
        <button
          aria-label={t('Categorize (C)')}
          type="button"

          onClick={() => onEdit('category')}
          className={item}
        >
          <Tags className="size-4" /> <Trans>Categorize</Trans>
        </button>
      </Tooltip>
      <Tooltip label={t('Toggle cleared (L)')}>
        <button
          aria-label={t('Toggle cleared (L)')}
          type="button"

          onClick={onToggleCleared}
          className={item}
        >
          <CircleCheck className="size-4" />{' '}
          {allCleared ? t('Unclear') : t('Clear')}
        </button>
      </Tooltip>
      <Tooltip label={t('Duplicate (U)')}>
        <button
          aria-label={t('Duplicate (U)')}
          type="button"

          onClick={onDuplicate}
          className={item}
        >
          <Copy className="size-4" /> <Trans>Duplicate</Trans>
        </button>
      </Tooltip>
      <Menu
        position="top-end"
        width={240}
        target={
          <button type="button" className={item}>
            <MoreHorizontal className="size-4" /> <Trans>More</Trans>
          </button>
        }
      >
        <MenuItem shortcut={['F']} onClick={onShow}>
          <Trans>Show</Trans>
        </MenuItem>
        {onViewSchedule && (
          <MenuItem shortcut={['S']} onClick={onViewSchedule}>
            <Trans>View schedule</Trans>
          </MenuItem>
        )}
        {onUnlinkSchedule && (
          <MenuItem onClick={onUnlinkSchedule}>
            <Trans>Unlink schedule</Trans>
          </MenuItem>
        )}
        {onLinkSchedule && (
          <MenuItem shortcut={['S']} onClick={onLinkSchedule}>
            <Trans>Link schedule</Trans>
          </MenuItem>
        )}
        <MenuItem onClick={onCreateRule}>
          <Trans>Create rule</Trans>
        </MenuItem>
        <MenuItem onClick={onRunRules}>
          <Trans>Apply rules</Trans>
        </MenuItem>
        {onMakeTransfer && (
          <MenuItem shortcut={['R']} onClick={onMakeTransfer}>
            <Trans>Make transfer</Trans>
          </MenuItem>
        )}
        {onMakeSplit && (
          <MenuItem onClick={onMakeSplit}>
            <Trans>Make as split transaction</Trans>
          </MenuItem>
        )}
        {onUnsplit && (
          <MenuItem onClick={onUnsplit}>
            <Trans>Unsplit transactions</Trans>
          </MenuItem>
        )}
        {onMerge && (
          <MenuItem shortcut={['G']} onClick={onMerge}>
            <Trans>Merge transactions</Trans>
          </MenuItem>
        )}
        <MenuDivider />
        <MenuItem shortcut={['E']} onClick={() => onEdit('date')}>
          <Trans>Set date…</Trans>
        </MenuItem>
        <MenuItem
          icon={<FolderInput className="size-4" />}
          shortcut={['A']}
          onClick={() => onEdit('account')}
        >
          <Trans>Move to account…</Trans>
        </MenuItem>
        <MenuItem shortcut={['P']} onClick={() => onEdit('payee')}>
          <Trans>Set payee…</Trans>
        </MenuItem>
        <MenuItem shortcut={['N']} onClick={() => onEdit('notes')}>
          <Trans>Set notes…</Trans>
        </MenuItem>
        <MenuItem shortcut={['M']} onClick={() => onEdit('amount')}>
          <Trans>Set amount…</Trans>
        </MenuItem>
        <MenuDivider />
        <MenuItem
          danger
          icon={<Trash2 className="size-4" />}
          shortcut={['D']}
          onClick={onDelete}
        >
          <Trans>Delete</Trans>
        </MenuItem>
      </Menu>
    </div>
  );
}
