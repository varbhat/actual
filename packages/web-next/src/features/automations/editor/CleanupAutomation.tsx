import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '#components/ui/Button';
import { ExternalLink } from '#components/ui/ExternalLink';
import type {
  CleanupConfig,
  GroupCleanup,
} from '#features/automations/cleanupModel';
import type { CleanupGroup } from '#features/automations/useCleanupGroups';

import { CleanupGroupPicker } from './CleanupGroupPicker';
import { CleanupScopeCard } from './CleanupScopeCard';

export function CleanupAutomation({
  config,
  groups,
  onChange,
  onCreateGroup,
}: {
  config: CleanupConfig;
  groups: CleanupGroup[];
  onChange: (next: CleanupConfig) => void;
  onCreateGroup: (name: string) => Promise<string>;
}) {
  const { t } = useTranslation();
  const [picking, setPicking] = useState(false);
  const updateGroup = (groupId: string, patch: Partial<GroupCleanup>) =>
    onChange({
      ...config,
      groups: config.groups.map(g =>
        g.groupId === groupId ? { ...g, ...patch } : g,
      ),
    });
  return (
    <div className="space-y-3">
      <p className="text-[12px] text-ink-muted">
        <Trans>
          End of month cleanup is a one-click reallocation of funds. Categories
          you choose to <strong>send leftover</strong> return their surplus to a
          pool; categories you mark to <strong>receive leftover</strong> receive
          part or all of that pool back. By default, the pool is To Budget. You
          can also create named pools so the surplus only moves between
          categories set to use that pool.
        </Trans>{' '}
        <ExternalLink
          href="https://actualbudget.org/docs/experimental/monthly-cleanup#local-group-source-and-sinks"
          className="font-semibold text-primary"
        >
          <Trans>Learn more</Trans>
        </ExternalLink>
      </p>
      <CleanupScopeCard
        title={t('Global')}
        sendLabel={t('Send leftover')}
        takeLabel={t('Receive leftover')}
        send={config.global.send}
        take={config.global.take}
        weight={config.global.weight}
        overspendOnly={false}
        showOverspendOnly={false}
        onChange={patch =>
          onChange({ ...config, global: { ...config.global, ...patch } })
        }
      />
      {config.groups.map(g => (
        <CleanupScopeCard
          key={g.groupId}
          title={t('Pool: {{groupName}}', {
            groupName:
              groups.find(x => x.id === g.groupId)?.name ?? t('Unknown pool'),
          })}
          sendLabel={t('Send leftover to pool')}
          takeLabel={t('Receive leftover from pool')}
          send={g.send}
          take={g.take}
          weight={g.weight}
          overspendOnly={g.overspendOnly}
          showOverspendOnly
          onChange={patch => updateGroup(g.groupId, patch)}
          onRemove={() =>
            onChange({
              ...config,
              groups: config.groups.filter(x => x.groupId !== g.groupId),
            })
          }
        />
      ))}
      {/* The engine allows several pools per category, but the result depends on
          category order, so (like Actual) the editor caps it at one. */}
      {config.groups.length === 0 &&
        (picking ? (
          <CleanupGroupPicker
            groups={groups}
            onCreate={onCreateGroup}
            onSelect={groupId => {
              onChange({
                ...config,
                groups: [
                  ...config.groups,
                  {
                    groupId,
                    send: false,
                    take: false,
                    weight: 1,
                    overspendOnly: false,
                  },
                ],
              });
              setPicking(false);
            }}
          />
        ) : (
          <Button size="sm" variant="ghost" onClick={() => setPicking(true)}>
            + <Trans>Add to a pool</Trans>
          </Button>
        ))}
    </div>
  );
}
