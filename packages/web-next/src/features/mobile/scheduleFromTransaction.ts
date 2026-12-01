// Desktop's "Schedule" for a future-dated transaction (mobile TransactionEdit
// + util/schedule-actions): a one-off schedule that posts the transaction.
import * as monthUtils from '@actual-app/core/shared/months';
import { getUpcomingDays } from '@actual-app/core/shared/schedules';
import type {
  RuleActionEntity,
  RuleConditionEntity,
  ScheduleEntity,
  TransactionEntity,
} from '@actual-app/core/types/models';

import { q, runQuery, send } from '#lib/backend';

type SplitDraft = {
  amount?: number | null;
  payee?: string | null;
  category?: string | null;
  notes?: string | null;
};

export type ScheduleDraft = SplitDraft & {
  date: TransactionEntity['date'];
  account?: string | null;
  is_parent?: boolean;
  subtransactions?: SplitDraft[];
};

export function isFutureDate(date: string, today = monthUtils.currentDay()) {
  return date > today;
}

export function futureTransactionInfo(
  date: string,
  upcomingLength: string,
  today = monthUtils.currentDay(),
) {
  const upcomingDays = getUpcomingDays(upcomingLength, today);
  const daysUntilTransaction = monthUtils.differenceInCalendarDays(date, today);
  return {
    isBeyondWindow: daysUntilTransaction > upcomingDays,
    daysUntilTransaction,
    upcomingDays,
  };
}

/** Rule conditions and actions, exactly as desktop builds them. */
export function scheduleRuleFor(tx: ScheduleDraft) {
  const conditions: RuleConditionEntity[] = [
    { op: 'is', field: 'date', value: tx.date },
  ];
  const actions: RuleActionEntity[] = [];
  if (tx.amount != null) {
    conditions.push({ op: 'is', field: 'amount', value: tx.amount });
  }
  if (tx.payee) conditions.push({ op: 'is', field: 'payee', value: tx.payee });
  if (tx.account) {
    conditions.push({ op: 'is', field: 'account', value: tx.account });
  }
  if (tx.is_parent && tx.subtransactions) {
    if (tx.notes) {
      actions.push({
        op: 'set',
        field: 'notes',
        value: tx.notes,
        options: { splitIndex: 0 },
      });
    }
    tx.subtransactions.forEach((split, index) => {
      const splitIndex = index + 1;
      actions.push({
        op: 'set',
        field: 'payee',
        value: split.payee || null,
        options: { splitIndex },
      });
      if (split.amount != null) {
        actions.push({
          op: 'set-split-amount',
          value: split.amount,
          options: { splitIndex, method: 'fixed-amount' },
        });
      }
      if (split.category) {
        actions.push({
          op: 'set',
          field: 'category',
          value: split.category,
          options: { splitIndex },
        });
      }
      if (split.notes) {
        actions.push({
          op: 'set',
          field: 'notes',
          value: split.notes,
          options: { splitIndex },
        });
      }
    });
  } else {
    if (tx.category) {
      actions.push({ op: 'set', field: 'category', value: tx.category });
    }
    if (tx.notes) actions.push({ op: 'set', field: 'notes', value: tx.notes });
  }
  return { conditions, actions };
}

export async function createScheduleFromTransaction(
  tx: ScheduleDraft,
): Promise<ScheduleEntity['id']> {
  const { conditions, actions } = scheduleRuleFor(tx);
  const formattedDate = monthUtils.format(tx.date, 'MMM dd, yyyy');
  const id = (await send('schedule/create', {
    conditions,
    schedule: {
      posts_transaction: true,
      name: `Auto-created future transaction (${formattedDate}) - ${Date.now()}`,
    },
  })) as string;
  if (actions.length) {
    const rows = await runQuery<Array<{ rule: string }>>(
      q('schedules').filter({ id }).select('rule'),
    );
    const ruleId = rows[0]?.rule;
    const rule = ruleId ? await send('rule-get', { id: ruleId }) : null;
    if (rule) {
      await send('rule-update', {
        ...rule,
        actions: [
          ...rule.actions.filter(a => a.op === 'link-schedule'),
          ...actions,
        ],
      });
    }
  }
  return id;
}
