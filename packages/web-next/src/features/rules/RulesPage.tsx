import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { RuleEntity } from '@actual-app/core/types/models';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, CirclePlus, Search, Trash2 } from 'lucide-react';

import { PageHeader } from '#components/shell/PageHeader';
import { Button } from '#components/ui/Button';
import { cn } from '#components/ui/cn';
import { toast } from '#components/ui/Toast';
import { send } from '#lib/backend';
import { translateRuleStage } from '#lib/rule-names';

import { RuleEditorDialog } from './RuleEditorDialog';
import { actionText, conditionText } from './ruleText';
import { useNameLookups } from './useNameLookups';

export function RulesPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const names = useNameLookups();
  const { data: rules = [] } = useQuery({
    queryKey: ['rules', 'payees', 'categories'],
    queryFn: async () => (await send('rules-get')) as RuleEntity[],
  });
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<RuleEntity | null | 'new'>(null);
  const q = search.trim().toLowerCase();
  const visible = rules.filter(r => {
    if (!q) return true;
    const text = [
      ...r.conditions.map(c => conditionText(c, names)),
      ...r.actions.map(a => actionText(a, names)),
    ]
      .join(' ')
      .toLowerCase();
    return text.includes(q);
  });
  const deleteSelected = async () => {
    const res = (await send('rule-delete-all', [...selected] as never)) as {
      someDeletionsFailed?: boolean;
    } | null;
    if (res?.someDeletionsFailed) {
      toast(
        t('Some rules were not deleted because they are linked to schedules.'),
        { tone: 'warning' },
      );
    }
    setSelected(new Set());
    await queryClient.invalidateQueries({ queryKey: ['rules'] });
  };
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title={t('Rules')}
        subtitle={t(
          'Rules change transactions automatically when they are imported or entered.',
        )}
        actions={
          <>
            {selected.size > 0 && (
              <Button
                variant="danger"
                icon={<Trash2 className="size-4" />}
                onClick={() => void deleteSelected()}
              >
                {t('Delete {{count}} rules', { count: selected.size })}
              </Button>
            )}
            <Button
              variant="primary"
              icon={<CirclePlus className="size-4" />}
              onClick={() => setEditing('new')}
            >
              <Trans>Create rule</Trans>
            </Button>
          </>
        }
      />
      <div className="flex shrink-0 items-center border-b border-line px-6 py-2">
        <label className="relative block">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-ink-faint" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('Filter rules…')}
            aria-label={t('Filter rules')}
            className="h-8 w-72 rounded-lg border border-line-strong bg-canvas pr-3 pl-8 text-[13px] outline-none focus:border-primary"
          />
        </label>
        <span className="ml-auto text-[12px] text-ink-muted">
          {visible.length === 1
            ? t('1 rule')
            : t('{{count}} rules', { count: visible.length })}
        </span>
      </div>
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
        <div className="grid h-9 grid-cols-[40px_1fr] md:grid-cols-[40px_90px_1fr_32px_1fr] items-center border-b border-line text-[11px] font-semibold tracking-[0.06em] text-ink-muted uppercase">
          <div />
          <div className="hidden md:block">
            <Trans>Stage</Trans>
          </div>
          <div>
            <Trans>Conditions</Trans>
          </div>
          <div className="hidden md:block" />
          <div className="hidden md:block">
            <Trans>Actions</Trans>
          </div>
        </div>
        {visible.map(rule => (
          <div
            key={rule.id}
            role="row"
            onClick={() => setEditing(rule)}
            className={cn(
              'grid cursor-pointer grid-cols-[40px_1fr] items-start md:grid-cols-[40px_90px_1fr_32px_1fr] gap-y-1 border-b border-line py-2.5 text-[13px] hover:bg-surface/70',
              selected.has(rule.id) && 'bg-row-selected',
            )}
          >
            <div
              className="flex justify-center pt-0.5"
              onClick={e => e.stopPropagation()}
            >
              <input
                type="checkbox"
                aria-label={t('Select rule')}
                checked={selected.has(rule.id)}
                onChange={() =>
                  setSelected(prev => {
                    const next = new Set(prev);
                    if (next.has(rule.id)) next.delete(rule.id);
                    else next.add(rule.id);
                    return next;
                  })
                }
                className="size-3.5 accent-[var(--color-primary)]"
              />
            </div>
            <div className="hidden md:block">
              {rule.stage && (
                <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary">
                  {translateRuleStage(rule.stage)}
                </span>
              )}
            </div>
            <div className="space-y-1">
              {rule.conditions.map((c, i) => (
                <div
                  key={i}
                  className="w-fit rounded-md bg-surface px-2 py-0.5"
                >
                  {conditionText(c, names)}
                </div>
              ))}
            </div>
            <ArrowRight className="mt-1 hidden size-4 text-ink-faint md:block" />
            <div className="col-start-2 space-y-1 md:col-start-auto">
              {rule.actions.map((a, i) => (
                <div
                  key={i}
                  className="w-fit rounded-md bg-funded-bg/40 px-2 py-0.5"
                >
                  {actionText(a, names)}
                </div>
              ))}
            </div>
          </div>
        ))}
        {visible.length === 0 && (
          <p className="py-16 text-center text-[13px] text-ink-muted">
            <Trans>No rules yet.</Trans>
          </p>
        )}
      </div>
      <RuleEditorDialog
        rule={editing === 'new' ? null : editing}
        opened={editing != null}
        onClose={() => setEditing(null)}
      />
    </div>
  );
}
