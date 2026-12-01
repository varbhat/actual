import { useTranslation } from 'react-i18next';

import type { AccountEntity } from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp } from 'lucide-react';

import { send } from '#lib/backend';

import { Sheet } from './Sheet';

/** YNAB's "Reorder accounts": move an account up or down within its section (account-move). */
export function ReorderAccountsSheet({
  opened,
  onClose,
  accounts,
}: {
  opened: boolean;
  onClose: () => void;
  accounts: AccountEntity[];
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const sections = [
    accounts.filter(a => !a.offbudget),
    accounts.filter(a => a.offbudget),
  ];
  const move = async (list: AccountEntity[], i: number, dir: -1 | 1) => {
    // account-move puts `id` before `targetId` (null = end of the list).
    const targetId = dir === -1 ? list[i - 1].id : (list[i + 2]?.id ?? null);
    await send('account-move', { id: list[i].id, targetId });
    await queryClient.invalidateQueries({ queryKey: ['accounts'] });
  };
  const btn = 'rounded-full p-2 text-primary disabled:text-ink-faint';
  return (
    <Sheet opened={opened} onClose={onClose} title={t('Reorder accounts')}>
      <div className="space-y-4 px-4 pb-6">
        {sections.map((list, si) =>
          list.length ? (
            <section key={si}>
              <h3 className="px-1 pb-1 text-[12px] font-semibold tracking-[0.06em] text-ink-muted uppercase">
                {si === 0 ? t('On budget') : t('Off budget')}
              </h3>
              <ul className="overflow-hidden rounded-2xl border border-line">
                {list.map((a, i) => (
                  <li
                    key={a.id}
                    className="flex items-center border-b border-line px-4 py-1.5 last:border-b-0"
                  >
                    <span className="flex-1 truncate">{a.name}</span>
                    <button
                      type="button"
                      aria-label={t('Move {{name}} up', { name: a.name })}
                      disabled={i === 0}
                      onClick={() => void move(list, i, -1)}
                      className={btn}
                    >
                      <ArrowUp className="size-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={t('Move {{name}} down', { name: a.name })}
                      disabled={i === list.length - 1}
                      onClick={() => void move(list, i, 1)}
                      className={btn}
                    >
                      <ArrowDown className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null,
        )}
      </div>
    </Sheet>
  );
}
