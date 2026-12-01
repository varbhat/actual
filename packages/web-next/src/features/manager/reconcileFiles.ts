// Local budgets merged with the server's file list (pure; mirrors
// desktop-client's budgetfilesSlice reconcileFiles).

export type FileState =
  | 'local'
  | 'remote'
  | 'synced'
  | 'detached'
  | 'broken'
  | 'unknown';

export type FileUser = {
  userId: string;
  userName: string;
  displayName: string;
  owner: boolean;
};

export type BudgetFile = {
  /** Local id; absent for files only on the server. */
  id?: string;
  cloudFileId?: string;
  groupId?: string;
  name: string;
  state: FileState;
  owner?: string;
  encryptKeyId?: string;
  hasKey: boolean;
  usersWithAccess?: FileUser[];
};

export type LocalBudget = {
  id: string;
  name: string;
  cloudFileId?: string;
  groupId?: string;
  encryptKeyId?: string;
  owner?: string;
};

export type RemoteBudget = {
  fileId: string;
  groupId: string;
  name: string;
  encryptKeyId?: string;
  hasKey: boolean;
  owner: string;
  deleted: boolean;
  usersWithAccess?: FileUser[];
};

/**
 * `remote` is null when the server could not be asked (offline): synced
 * files then show as "unknown" rather than as missing from the server.
 * Files whose server copy is gone or not ours ("broken") sort last.
 */
export function reconcileFiles(
  local: LocalBudget[],
  remote: RemoteBudget[] | null,
): BudgetFile[] {
  const reconciled = new Set<string>();
  const files: Array<BudgetFile & { deleted?: boolean }> = local.map(l => {
    const base = {
      id: l.id,
      name: l.name,
      cloudFileId: l.cloudFileId,
      groupId: l.groupId,
      encryptKeyId: l.encryptKeyId,
      owner: l.owner,
      hasKey: true,
    };
    if (!l.cloudFileId || !l.groupId) return { ...base, state: 'local' };
    if (remote == null) return { ...base, state: 'unknown', owner: '' };
    const r = remote.find(f => f.fileId === l.cloudFileId);
    if (!r) return { ...base, state: 'broken', owner: '' };
    reconciled.add(r.fileId);
    return {
      ...base,
      name: r.name,
      deleted: r.deleted,
      encryptKeyId: r.encryptKeyId,
      hasKey: r.hasKey,
      owner: r.owner,
      usersWithAccess: r.usersWithAccess,
      state: r.groupId === l.groupId ? 'synced' : 'detached',
    };
  });
  for (const r of remote ?? []) {
    if (reconciled.has(r.fileId)) continue;
    files.push({
      cloudFileId: r.fileId,
      groupId: r.groupId,
      name: r.name,
      deleted: r.deleted,
      encryptKeyId: r.encryptKeyId,
      hasKey: r.hasKey,
      owner: r.owner,
      usersWithAccess: r.usersWithAccess,
      state: 'remote',
    });
  }
  const sorted = files
    .filter(f => !f.deleted)
    .map(({ deleted: _deleted, ...f }) => f)
    .sort((a, b) => a.name.localeCompare(b.name));
  return [
    ...sorted.filter(f => f.state !== 'broken'),
    ...sorted.filter(f => f.state === 'broken'),
  ];
}

/** Who owns a server file, for the multi-user file list. */
export function getOwnerName(file: BudgetFile, you: string, unknown: string) {
  if (file.state === 'local') return you;
  if (file.state === 'unknown' || file.state === 'broken') return unknown;
  const owner = file.usersWithAccess?.find(u => u.owner);
  if (!owner) return unknown;
  if (owner.userName === '') return 'Server';
  return owner.displayName || owner.userName;
}
