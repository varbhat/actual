import { Trans, useTranslation } from 'react-i18next';

import type { CleanupConfig } from '#features/automations/cleanupModel';
import type { CleanupGroup } from '#features/automations/useCleanupGroups';

type CleanupAutomationReadOnlyProps = {
  config: CleanupConfig;
  groups: CleanupGroup[];
};

export function CleanupAutomationReadOnly({
  config,
  groups,
}: CleanupAutomationReadOnlyProps) {
  const { t } = useTranslation();
  const isGlobal = config.global.send || config.global.take;
  const groupNames: string[] = [];
  for (const group of config.groups) {
    if (!group.send && !group.take) continue;
    const name =
      groups.find(g => g.id === group.groupId)?.name ?? t('Unknown pool');
    groupNames.push(name);
  }

  const total = (isGlobal ? 1 : 0) + groupNames.length;
  if (total === 0) return <Trans>No cleanup configured</Trans>;
  if (total > 1) {
    const count = total;
    return <Trans count={count}>Active in {{ count }} scopes</Trans>;
  }
  if (isGlobal) return <Trans>Active globally</Trans>;
  const scope = groupNames[0];
  return <Trans>Active in {{ scope }}</Trans>;
}
