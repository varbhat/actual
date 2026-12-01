import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { TransactionEntity } from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';
import { EllipsisVertical, Tags, X } from 'lucide-react';

import { useCategoryOptions } from '#components/pickers/useCategoryOptions';
import { toast } from '#components/ui/Toast';
import { BulkEditDialog } from '#features/register/BulkEditDialog';
import type { BulkField } from '#features/register/BulkEditDialog';
import { ReconciledConfirmDialog } from '#features/register/ReconciledConfirmDialog';
import { useBatchActions } from '#features/register/useBatchActions';
import { send } from '#lib/backend';
import { formatMoney } from '#lib/format';
import { useTransactionActions } from '#lib/transactions';

import { BulkActionsSheet } from './BulkActionsSheet';
import { FullPicker } from './FullPicker';

/**
 * YNAB app selection mode (A-022/A-023): a top bar "× N selected · total" and a
 * bottom bar "Categorize · ⋮" whose sheet has the desktop bulk actions.
 */
export function SelectionBar({
  selected,
  all,
  onDone,
}: {
  selected: TransactionEntity[];
  all: TransactionEntity[];
  onDone: () => void;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const actions = useTransactionActions();
  const batch = useBatchActions();
  const [categorizing, setCategorizing] = useState(false);
  const [more, setMore] = useState(false);
  const [field, setField] = useState<BulkField | null>(null);
  const options = useCategoryOptions({ includeIncome: true });
  const editable = selected.filter(x => !x.reconciled);
  const total = selected.reduce((n, x) => n + x.amount, 0);
  const done = (message?: string) => {
    if (message) toast(message, { tone: 'success' });
    onDone();
  };
  return (
    <>
      <div className="fixed inset-x-0 top-0 z-30 flex items-center gap-2 bg-shell px-3 pt-[max(10px,env(safe-area-inset-top))] pb-2.5 text-shell-text shadow-bar">
        <button
          type="button"
          aria-label={t('Cancel selection')}
          onClick={onDone}
          className="rounded-full p-1.5 hover:bg-shell-hover"
        >
          <X className="size-5" />
        </button>
        <span className="flex-1 text-[16px] font-bold">
          {t('{{count}} selected', { count: selected.length })}
        </span>
        <span className="font-semibold tabular-nums">
          <span className="privacy-blur">{formatMoney(total)}</span>
        </span>
      </div>
      <div className="fixed inset-x-3 bottom-[calc(72px+env(safe-area-inset-bottom))] z-30 flex items-center gap-1 rounded-2xl bg-shell px-2 py-1.5 text-shell-text shadow-bar">
        <span className="rounded-full bg-shell-active px-2.5 py-1 text-[13px] font-bold tabular-nums">
          {selected.length}
        </span>
        <button
          type="button"
          onClick={() => setCategorizing(true)}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl py-2 text-[14px] font-semibold hover:bg-shell-hover"
        >
          <Tags className="size-5" /> <Trans>Categorize</Trans>
        </button>
        <button
          type="button"
          aria-label={t('More actions')}
          onClick={() => setMore(true)}
          className="rounded-xl p-2 hover:bg-shell-hover"
        >
          <EllipsisVertical className="size-5" />
        </button>
      </div>
      <BulkActionsSheet
        opened={more}
        onClose={() => setMore(false)}
        selected={selected}
        onEdit={setField}
        onToggleCleared={() => {
          const target = !editable.every(x => x.cleared);
          void actions.update
            .mutateAsync(editable.map(x => ({ id: x.id, cleared: target })))
            .then(() => done());
        }}
        onDuplicate={() =>
          void actions.duplicate.mutateAsync(selected).then(() => done())
        }
        onMakeTransfer={() =>
          void actions.makeTransfer
            .mutateAsync(selected.map(x => x.id))
            .then(() => done())
        }
        onMerge={async () => {
          await send(
            'transactions-merge',
            selected.map(x => ({ id: x.id })) as never,
          );
          await queryClient.invalidateQueries({ queryKey: ['transactions'] });
          done(t('Transactions merged'));
        }}
        onUnsplit={() =>
          void actions.unsplit
            .mutateAsync(selected.map(x => x.id))
            .then(() => done())
        }
        onDelete={() => {
          if (
            !window.confirm(
              t('Delete {{count}} transactions?', { count: selected.length }),
            )
          ) {
            return;
          }
          void actions.remove
            .mutateAsync({ all, ids: selected.map(x => x.id) })
            .then(() => done());
        }}
        onCancel={onDone}
      />
      <BulkEditDialog
        field={field}
        count={selected.length}
        onClose={() => setField(null)}
        onApply={(f, value, mode) => {
          setField(null);
          // Same batch edit as desktop (notes modes, amount, reconciled warning).
          void batch.guardedEdit(
            f,
            selected.map(x => x.id),
            value,
            mode,
            () =>
              done(
                t('Updated {{count}} transactions', {
                  count: selected.length,
                }),
              ),
          );
        }}
      />
      <ReconciledConfirmDialog
        confirm={batch.confirm}
        onClose={batch.closeConfirm}
      />
      {categorizing && (
        <FullPicker
          title={t('Category')}
          options={options}
          value={null}
          onClose={() => setCategorizing(false)}
          onPick={category => {
            setCategorizing(false);
            void actions.update
              .mutateAsync(
                editable
                  .filter(x => !x.is_parent)
                  .map(x => ({ id: x.id, category })),
              )
              .then(() => done());
          }}
        />
      )}
    </>
  );
}
