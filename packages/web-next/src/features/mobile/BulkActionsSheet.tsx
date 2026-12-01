import { Trans, useTranslation } from 'react-i18next';

import type { TransactionEntity } from '@actual-app/core/types/models';
import {
  ArrowLeftRight,
  CalendarDays,
  CircleCheck,
  CircleDollarSign,
  Combine,
  Copy,
  Landmark,
  Split,
  StickyNote,
  Trash2,
  User,
  X,
} from 'lucide-react';

import type { BulkField } from '#features/register/BulkEditDialog';

import { Sheet } from './Sheet';
import { SheetItem } from './SheetItem';

/**
 * Selection ⋮ sheet (YNAB A-023) with every bulk action the desktop register
 * has: edit date/account/payee/notes, cleared, duplicate, make transfer, merge,
 * unsplit, delete. Availability follows the desktop rules.
 */
export function BulkActionsSheet({
  opened,
  onClose,
  selected,
  onEdit,
  onToggleCleared,
  onDuplicate,
  onMakeTransfer,
  onMerge,
  onUnsplit,
  onDelete,
  onCancel,
}: {
  opened: boolean;
  onClose: () => void;
  selected: TransactionEntity[];
  onEdit: (field: BulkField) => void;
  onToggleCleared: () => void;
  onDuplicate: () => void;
  onMakeTransfer: () => void;
  onMerge: () => void;
  onUnsplit: () => void;
  onDelete: () => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();
  const run = (fn: () => void) => () => {
    onClose();
    fn();
  };
  const [a, b] = selected;
  const canTransfer =
    selected.length === 2 &&
    a.account !== b.account &&
    a.amount === -b.amount &&
    !selected.some(x => x.reconciled || x.is_parent || x.is_child);
  const canMerge = selected.length === 2;
  const canUnsplit =
    selected.length > 0 &&
    selected.every(x => (x.is_parent || x.is_child) && !x.reconciled);
  const allCleared = selected.every(x => x.cleared);
  const icon = 'size-5';
  return (
    <Sheet
      opened={opened}
      onClose={onClose}
      title={t('{{count}} selected', { count: selected.length })}
    >
      <div className="pb-6">
        <SheetItem
          icon={<CalendarDays className={icon} />}
          onClick={run(() => onEdit('date'))}
        >
          <Trans>Edit date</Trans>
        </SheetItem>
        <SheetItem
          icon={<Landmark className={icon} />}
          onClick={run(() => onEdit('account'))}
        >
          <Trans>Edit account</Trans>
        </SheetItem>
        <SheetItem
          icon={<User className={icon} />}
          onClick={run(() => onEdit('payee'))}
        >
          <Trans>Edit payee</Trans>
        </SheetItem>
        <SheetItem
          icon={<StickyNote className={icon} />}
          onClick={run(() => onEdit('notes'))}
        >
          <Trans>Edit notes</Trans>
        </SheetItem>
        <SheetItem
          icon={<CircleDollarSign className={icon} />}
          onClick={run(() => onEdit('amount'))}
        >
          <Trans>Edit amount</Trans>
        </SheetItem>
        <SheetItem
          icon={<CircleCheck className={icon} />}
          onClick={run(onToggleCleared)}
        >
          {allCleared ? t('Mark as uncleared') : t('Mark as cleared')}
        </SheetItem>
        <SheetItem icon={<Copy className={icon} />} onClick={run(onDuplicate)}>
          <Trans>Duplicate</Trans>
        </SheetItem>
        <SheetItem
          icon={<ArrowLeftRight className={icon} />}
          disabled={!canTransfer}
          onClick={run(onMakeTransfer)}
        >
          <Trans>Make transfer</Trans>
        </SheetItem>
        <SheetItem
          icon={<Combine className={icon} />}
          disabled={!canMerge}
          onClick={run(onMerge)}
        >
          <Trans>Merge</Trans>
        </SheetItem>
        {canUnsplit && (
          <SheetItem icon={<Split className={icon} />} onClick={run(onUnsplit)}>
            <Trans>Unsplit</Trans>
          </SheetItem>
        )}
        <SheetItem
          danger
          icon={<Trash2 className={icon} />}
          onClick={run(onDelete)}
        >
          <Trans>Delete</Trans>
        </SheetItem>
        <SheetItem icon={<X className={icon} />} onClick={run(onCancel)}>
          <Trans>Cancel selection</Trans>
        </SheetItem>
      </div>
    </Sheet>
  );
}
