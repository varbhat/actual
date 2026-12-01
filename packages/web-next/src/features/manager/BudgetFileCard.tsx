import { Trans, useTranslation } from 'react-i18next';

import {
  Cloud,
  CloudDownload,
  CloudOff,
  HardDrive,
  Lock,
  MoreHorizontal,
  Unlink,
  Users,
} from 'lucide-react';

import { IconButton } from '#components/ui/IconButton';
import { Menu } from '#components/ui/Menu';
import { MenuItem } from '#components/ui/MenuItem';
import { Tooltip } from '#components/ui/Tooltip';

import type { BudgetFile } from './files';
import { getOwnerName } from './reconcileFiles';

export function BudgetFileCard({
  file,
  onOpen,
  onDelete,
  onDuplicate,
  multiuser = false,
  currentUserId,
}: {
  file: BudgetFile;
  onOpen: () => void;
  onDelete: () => void;
  onDuplicate?: () => void;
  /** OpenID server with several users: show owners and sharing. */
  multiuser?: boolean;
  currentUserId?: string;
}) {
  const { t } = useTranslation();
  const states = {
    local: { icon: HardDrive, text: t('Local') },
    broken: { icon: HardDrive, text: t('Local') },
    synced: { icon: Cloud, text: t('Synced') },
    remote: { icon: CloudDownload, text: t('Available for download') },
    detached: { icon: Unlink, text: t('Out of sync with the server') },
    unknown: { icon: CloudOff, text: t('Network unavailable') },
  } as const;
  const S = states[file.state];
  const showOwner = multiuser && file.owner !== currentUserId;
  const shared = (file.usersWithAccess ?? [])
    .filter(u => u.userName !== '')
    .map(u =>
      u.userId === currentUserId ? t('You') : u.displayName || u.userName,
    )
    .sort((a, b) => a.localeCompare(b));
  const showShared =
    multiuser &&
    shared.length > 0 &&
    !(shared.length === 1 && file.usersWithAccess?.[0]?.owner);
  const description =
    file.state === 'unknown'
      ? t(
          'This is a cloud-based file but its state is unknown because you are offline.',
        )
      : file.encryptKeyId
        ? file.hasKey
          ? t('This file is encrypted and you have key to access it.')
          : t('This file is encrypted and you do not have the key for it.')
        : undefined;
  return (
    <div className="group relative">
      <Tooltip label={description}>
        <button
          aria-label={description}
          type="button"
          onClick={onOpen}

          className="flex h-40 w-full flex-col justify-between rounded-2xl bg-canvas p-5 text-left shadow-[0_1px_2px_rgb(0_0_0/0.06),0_0_0_1px_var(--color-line)] transition hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgb(0_0_0/0.08),0_0_0_1px_var(--color-primary)]"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-lg font-bold text-primary">
            {file.name.slice(0, 1).toUpperCase()}
          </span>
          <span>
            <span className="flex items-center gap-1.5">
              <span className="truncate text-lg font-semibold">
                {file.name}
              </span>
              {showShared && (
                <Users
                  className="size-4 shrink-0 text-ink-muted"
                  aria-label={t('File shared with: {{users}}', {
                    users: shared.join(', '),
                  })}
                >
                  <title>
                    {t('File shared with: {{users}}', {
                      users: shared.join(', '),
                    })}
                  </title>
                </Users>
              )}
            </span>
            <span className="flex items-center gap-1.5 text-[13px] text-ink-muted">
              <S.icon className="size-3.5" />
              {S.text}
              {file.encryptKeyId && (
                <span
                  className="flex items-center gap-1"
                  title={
                    file.hasKey
                      ? t('Encrypted, and you have the key')
                      : t('Encrypted, and you do not have the key')
                  }
                >
                  · <Lock className="size-3.5" />
                </span>
              )}
            </span>
            {showOwner && (
              <span className="mt-0.5 block truncate text-[12px] text-ink-faint">
                {t('Owner: {{name}}', {
                  name: getOwnerName(file, t('You'), t('Unknown')),
                })}
              </span>
            )}
          </span>
        </button>
      </Tooltip>
      <div className="absolute top-3 right-3 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
        <Menu
          position="bottom-end"
          width={180}
          target={
            <IconButton label={t('File menu')} size="sm">
              <MoreHorizontal className="size-4" />
            </IconButton>
          }
        >
          {onDuplicate && (
            <MenuItem onClick={onDuplicate}>
              <Trans>Duplicate</Trans>
            </MenuItem>
          )}
          <MenuItem danger onClick={onDelete}>
            <Trans>Delete</Trans>
          </MenuItem>
        </Menu>
      </div>
    </div>
  );
}
