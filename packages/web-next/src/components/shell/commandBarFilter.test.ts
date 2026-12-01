import { describe, expect, it, vi } from 'vitest';

import { filterCommands, scoreCommand } from './commandBarFilter';

const noop = vi.fn();
const actions = [
  { id: '1', group: 'Navigation', label: 'Budget', onClick: noop },
  { id: '2', group: 'Navigation', label: 'Reports', onClick: noop },
  { id: '3', group: 'Accounts', label: 'Checking', onClick: noop },
  { id: '4', group: 'Accounts', label: 'Rebudget savings', onClick: noop },
];

describe('scoreCommand', () => {
  it('ranks prefix > substring > subsequence', () => {
    expect(scoreCommand('Budget', 'bud')).toBe(3);
    expect(scoreCommand('Rebudget', 'bud')).toBe(2);
    expect(scoreCommand('Bank sync', 'bsy')).toBe(1);
    expect(scoreCommand('Budget', 'xyz')).toBe(0);
    expect(scoreCommand('Budget', '  ')).toBe(1);
  });
});

describe('filterCommands', () => {
  it('returns everything grouped for an empty query', () => {
    expect(filterCommands('', actions).map(g => g.group)).toEqual([
      'Navigation',
      'Accounts',
    ]);
  });

  it('orders groups by their best match', () => {
    const result = filterCommands('check', actions);
    expect(result).toEqual([{ group: 'Accounts', actions: [actions[2]] }]);
    const bud = filterCommands('bud', actions);
    expect(bud[0].actions[0].label).toBe('Budget');
    expect(bud[1].actions[0].label).toBe('Rebudget savings');
  });
});
