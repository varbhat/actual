import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { ArrowDown, ArrowUp, Lock } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';

import { isColumnId, isLocked } from './columnLayout';
import type { ColumnEntry, ColumnId } from './columnLayout';

/** Actual's "Manage columns" modal: show/hide and reorder register columns. */
export function ManageColumnsDialog({
  opened,
  onClose,
  entries,
  onSave,
  showAccount,
}: {
  opened: boolean;
  onClose: () => void;
  entries: ColumnEntry[];
  onSave: (entries: ColumnEntry[], applyToAll: boolean) => void;
  /** The account column only exists in multi-account views. */
  showAccount: boolean;
}) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(entries);
  const [applyToAll, setApplyToAll] = useState(false);
  const labels: Record<ColumnId, string> = {
    date: t('Date'),
    account: t('Account'),
    payee: t('Payee'),
    group: t('Category group'),
    category: t('Category'),
    notes: t('Notes'),
    payment: t('Payment'),
    deposit: t('Deposit'),
    balance: t('Running balance'),
    cleared: t('Cleared'),
  };
  // Only columns web-next renders are listed; others keep their stored slot.
  const rows = draft.filter(
    e => isColumnId(e.id) && (showAccount || e.id !== 'account'),
  );
  const move = (id: string, dir: -1 | 1) => {
    const ids = rows.map(r => r.id);
    const i = ids.indexOf(id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    const a = draft.findIndex(e => e.id === ids[i]);
    const b = draft.findIndex(e => e.id === ids[j]);
    const next = [...draft];
    [next[a], next[b]] = [next[b], next[a]];
    setDraft(next);
  };
  return (
    <Dialog
      opened={opened}
      onClose={onClose}
      title={<Trans>Manage columns</Trans>}
      size={420}
      footer={
        <>
          <label className="mr-auto flex items-center gap-2 text-[13px]">
            <input
              type="checkbox"
              checked={applyToAll}
              onChange={e => setApplyToAll(e.target.checked)}
              className="size-4 accent-[var(--color-primary)]"
            />
            <Trans>Apply to all accounts</Trans>
          </label>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onSave(draft, applyToAll);
              onClose();
            }}
          >
            <Trans>Save</Trans>
          </Button>
        </>
      }
    >
      <ul className="divide-y divide-line rounded-lg border border-line">
        {rows.map((e, i) => (
          <li
            key={e.id}
            className="flex items-center gap-2 px-3 py-2 text-[13px]"
          >
            <label className="flex flex-1 items-center gap-2">
              <input
                type="checkbox"
                disabled={isLocked(e.id)}
                checked={!e.hidden}
                onChange={ev =>
                  setDraft(
                    draft.map(x =>
                      x.id === e.id ? { ...x, hidden: !ev.target.checked } : x,
                    ),
                  )
                }
                className="size-4 accent-[var(--color-primary)]"
              />
              {isColumnId(e.id) ? labels[e.id] : e.id}
              {isLocked(e.id) && (
                <Lock
                  className="size-3.5 text-ink-faint"
                  aria-label={t('Always shown')}
                />
              )}
            </label>
            <button
              type="button"
              disabled={i === 0}
              aria-label={t('Move {{name}} left', {
                name: isColumnId(e.id) ? labels[e.id] : e.id,
              })}
              onClick={() => move(e.id, -1)}
              className="rounded p-1 text-primary hover:bg-primary-soft disabled:text-ink-faint disabled:hover:bg-transparent"
            >
              <ArrowUp className="size-4" />
            </button>
            <button
              type="button"
              disabled={i === rows.length - 1}
              aria-label={t('Move {{name}} right', {
                name: isColumnId(e.id) ? labels[e.id] : e.id,
              })}
              onClick={() => move(e.id, 1)}
              className="rounded p-1 text-primary hover:bg-primary-soft disabled:text-ink-faint disabled:hover:bg-transparent"
            >
              <ArrowDown className="size-4" />
            </button>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
