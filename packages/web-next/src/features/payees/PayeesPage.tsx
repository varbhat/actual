import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { useQuery } from '@tanstack/react-query';
import { Ghost, Lightbulb } from 'lucide-react';

import { PageHeader } from '#components/shell/PageHeader';
import { Button } from '#components/ui/Button';
import { cn } from '#components/ui/cn';
import { send } from '#lib/backend';
import { useAccounts, usePayees } from '#lib/data';

import { CategoryLearningDialog } from './CategoryLearningDialog';
import { usePayeeRuleCounts } from './lib';
import { MultiPayeePanel } from './MultiPayeePanel';
import { PayeeList } from './PayeeList';
import { SinglePayeePanel } from './SinglePayeePanel';

/** Payees, laid out like YNAB's "Manage Payees" master/detail. */
export function PayeesPage() {
  const { t } = useTranslation();
  const { data: payees = [] } = usePayees();
  const { data: accounts = [] } = useAccounts();
  const { data: ruleCounts = new Map() } = usePayeeRuleCounts();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const [learningOpen, setLearningOpen] = useState(false);
  const accountsById = new Map(accounts.map(a => [a.id, a]));
  const chosen = payees.filter(p => selected.has(p.id));
  const { data: orphaned } = useQuery({
    queryKey: ['payees', 'transactions', 'orphaned'],
    queryFn: async () =>
      new Set(
        ((await send('payees-get-orphaned')) as Array<{ id: string }>).map(
          p => p.id,
        ),
      ),
  });
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title={t('Payees')}
        subtitle={t(
          'Rename, merge and manage rules for the people and places you pay.',
        )}
        actions={
          <Button
            icon={<Lightbulb className="size-4" />}
            onClick={() => setLearningOpen(true)}
          >
            <Trans>Category learning</Trans>
          </Button>
        }
      />
      <CategoryLearningDialog
        opened={learningOpen}
        onClose={() => setLearningOpen(false)}
      />
      <div className="flex min-h-0 flex-1">
        <div className="w-full shrink-0 border-r border-line md:w-[340px]">
          <PayeeList
            payees={payees}
            accountsById={accountsById}
            ruleCounts={ruleCounts}
            selected={selected}
            onToggle={id =>
              setSelected(prev => {
                const next = new Set(prev);
                if (next.has(id)) next.delete(id);
                else next.add(id);
                return next;
              })
            }
            onToggleAll={(ids, on) =>
              setSelected(prev =>
                on
                  ? new Set([...prev, ...ids])
                  : new Set([...prev].filter(id => !ids.includes(id))),
              )
            }
            search={search}
            onSearch={setSearch}
            orphaned={orphaned}
          />
        </div>
        <div
          className={cn(
            'scrollbar-thin min-w-0 flex-1 overflow-y-auto bg-surface p-6',
            chosen.length
              ? 'max-md:fixed max-md:inset-0 max-md:z-40 max-md:p-4'
              : 'max-md:hidden',
          )}
        >
          <div className="mx-auto max-w-2xl">
            {chosen.length > 0 && (
              <button
                type="button"
                onClick={() => setSelected(new Set())}
                className="mb-3 text-[14px] font-semibold text-primary md:hidden"
              >
                ← <Trans>Payees</Trans>
              </button>
            )}
            {chosen.length === 0 && (
              <div className="grid place-items-center py-24 text-center text-ink-muted">
                <Ghost
                  className="mb-3 size-14 text-ink-faint"
                  strokeWidth={1.4}
                />
                <Trans>Select a payee to edit.</Trans>
              </div>
            )}
            {chosen.length === 1 && <SinglePayeePanel payee={chosen[0]} />}
            {chosen.length > 1 && (
              <MultiPayeePanel
                payees={chosen}
                onDone={() => setSelected(new Set())}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
