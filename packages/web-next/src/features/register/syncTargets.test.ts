import type { AccountEntity } from '@actual-app/core/types/models';
import { describe, expect, it } from 'vitest';

import { accountsToSync } from './syncTargets';

const acct = (id: string, extra: Partial<AccountEntity>) =>
  ({
    id,
    name: id,
    offbudget: 0,
    closed: 0,
    sort_order: 0,
    tombstone: 0,
    account_sync_source: 'goCardless',
    ...extra,
  }) as AccountEntity;

const accounts = [
  acct('off', { offbudget: 1, sort_order: 1 }),
  acct('b', { sort_order: 2 }),
  acct('a', { sort_order: 1 }),
  acct('closed', { closed: 1 }),
  acct('manual', { account_sync_source: null }),
];

describe('accountsToSync', () => {
  it('syncs every open linked account from All accounts, on budget first', () => {
    expect(accountsToSync(accounts, null).map(a => a.id)).toEqual([
      'a',
      'b',
      'off',
    ]);
  });

  it('limits on/off budget views', () => {
    expect(accountsToSync(accounts, 'offbudget').map(a => a.id)).toEqual([
      'off',
    ]);
    expect(accountsToSync(accounts, 'onbudget').map(a => a.id)).toEqual([
      'a',
      'b',
    ]);
  });

  it('syncs a single linked account only', () => {
    expect(accountsToSync(accounts, 'b').map(a => a.id)).toEqual(['b']);
    expect(accountsToSync(accounts, 'manual')).toEqual([]);
  });
});
