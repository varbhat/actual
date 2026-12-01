import { describe, expect, it } from 'vitest';

import type { BudgetMonth } from '#lib/budget';

import { fundGoalAmount } from './fundGoal';

function month(cells: Record<string, number | null>): BudgetMonth {
  return {
    month: '2026-12',
    get: n => cells[n] ?? 0,
    raw: n => cells[n] ?? null,
  };
}

describe('fundGoalAmount', () => {
  it('funds the shortfall', () => {
    const d = month({ 'goal-c': 500, 'budget-c': 200, 'to-budget': 1000 });
    expect(fundGoalAmount('envelope', d, 'c')).toBe(300);
  });
  it('caps at To Budget', () => {
    const d = month({ 'goal-c': 500, 'budget-c': 200, 'to-budget': 100 });
    expect(fundGoalAmount('envelope', d, 'c')).toBe(100);
  });
  it('is zero for long goals, no goal, funded goals or tracking', () => {
    const long = month({
      'goal-c': 500,
      'long-goal-c': 1,
      'to-budget': 1000,
    });
    expect(fundGoalAmount('envelope', long, 'c')).toBe(0);
    expect(fundGoalAmount('envelope', month({ 'to-budget': 9 }), 'c')).toBe(0);
    const funded = month({ 'goal-c': 5, 'budget-c': 5, 'to-budget': 9 });
    expect(fundGoalAmount('envelope', funded, 'c')).toBe(0);
    const d = month({ 'goal-c': 500, 'to-budget': 1000 });
    expect(fundGoalAmount('tracking', d, 'c')).toBe(0);
  });
  it('is zero when nothing is left to budget', () => {
    const d = month({ 'goal-c': 500, 'to-budget': -50 });
    expect(fundGoalAmount('envelope', d, 'c')).toBe(0);
  });
});
