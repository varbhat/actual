import { describe, expect, it } from 'vitest';

import { reconcileFiles } from './reconcileFiles';
import type { LocalBudget, RemoteBudget } from './reconcileFiles';

const remote = (fileId: string, groupId: string, extra = {}): RemoteBudget => ({
  fileId,
  groupId,
  name: `R ${fileId}`,
  hasKey: true,
  owner: 'u1',
  deleted: false,
  ...extra,
});

describe('reconcileFiles', () => {
  const local: LocalBudget[] = [
    { id: 'a', name: 'A local' },
    { id: 'b', name: 'B synced', cloudFileId: 'cb', groupId: 'g1' },
    { id: 'c', name: 'C detached', cloudFileId: 'cc', groupId: 'old' },
    { id: 'd', name: 'D broken', cloudFileId: 'cd', groupId: 'g4' },
  ];

  it('classifies local, synced, detached, remote and broken files', () => {
    const files = reconcileFiles(local, [
      remote('cb', 'g1'),
      remote('cc', 'new'),
      remote('ce', 'g5'),
      remote('cf', 'g6', { deleted: true }),
    ]);
    expect(files.map(f => [f.id ?? f.cloudFileId, f.state])).toEqual([
      ['a', 'local'],
      ['b', 'synced'],
      ['c', 'detached'],
      ['ce', 'remote'],
      ['d', 'broken'],
    ]);
    // The server's name wins for synced files.
    expect(files.find(f => f.id === 'b')?.name).toBe('R cb');
  });

  it('marks cloud files as unknown while offline', () => {
    const files = reconcileFiles(local, null);
    expect(files.filter(f => f.state === 'unknown').map(f => f.id)).toEqual([
      'b',
      'c',
      'd',
    ]);
    expect(files.find(f => f.id === 'a')?.state).toBe('local');
  });
});
