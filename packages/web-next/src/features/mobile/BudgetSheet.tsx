import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { useNavigate } from '@tanstack/react-router';
import { ArrowRightLeft, Info, Zap } from 'lucide-react';

import { useCategoryOptions } from '#components/pickers/useCategoryOptions';
import { cell, useBudgetActions, useBudgetMonth } from '#lib/budget';
import { formatMoney } from '#lib/format';

import { AmountKeypadSheet } from './AmountKeypadSheet';
import { CategoryAutoSheet } from './CategoryAutoSheet';
import { FullPicker } from './FullPicker';
import { Keypad } from './Keypad';
import { display, evaluate, press, toExpr } from './keypad';
import { Sheet } from './Sheet';
import { undoToast } from './undoToast';

/** Budget a category with the calculator keypad, or move its money. */
export function BudgetSheet({
  month,
  category,
  onClose,
}: {
  month: string;
  category: { id: string; name: string } | null;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data } = useBudgetMonth(month);
  const actions = useBudgetActions();
  const [expr, setExpr] = useState('');
  const [moving, setMoving] = useState(false);
  const [moveTo, setMoveTo] = useState<string | null>(null);
  const [auto, setAuto] = useState(false);
  const options = useCategoryOptions({
    month,
    excludeIds: category ? [category.id] : [],
  });
  const current = category ? (data?.get(cell.budgeted(category.id)) ?? 0) : 0;
  useEffect(() => {
    if (category) {
      setExpr(current === 0 ? '' : toExpr(current));
    }
    // only when another category opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category?.id]);
  if (!category) return null;
  const value = evaluate(expr) ?? 0;
  const done = () => {
    if (value !== current) {
      const name = category.name;
      void actions.setAmount
        .mutateAsync({ month, category: category.id, amount: value })
        .then(() =>
          undoToast(
            t('Budgeted {{amount}} for {{name}}', {
              amount: formatMoney(value),
              name,
            }),
            t('Undo'),
          ),
        );
    }
    onClose();
  };
  const balance = data?.get(cell.balance(category.id)) ?? 0;
  return (
    <>
      <Sheet
        opened={!auto && !moving && !moveTo}
        onClose={done}
        title={category.name}
      >
        <div className="px-4 pb-3">
          <div className="flex justify-between text-[13px] text-ink-muted">
            <span>
              <Trans>Budgeted</Trans>
            </span>
            <span>
              <Trans>Balance</Trans>{' '}
              <span className="privacy-blur font-semibold text-ink tabular-nums">
                {formatMoney(balance)}
              </span>
            </span>
          </div>
          <div className="privacy-blur mt-1 text-right text-3xl font-bold text-primary tabular-nums">
            {expr ? display(expr, formatMoney) : formatMoney(0)}
          </div>
        </div>
        <Keypad
          onKey={k => setExpr(press({ expr }, k).expr)}
          onDone={done}
          extra={
            <>
              <button
                type="button"
                onClick={() => setAuto(true)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-card py-2 text-[13px] font-semibold text-primary"
              >
                <Zap className="size-4" /> <Trans>Auto</Trans>
              </button>
              <button
                type="button"
                onClick={() => setMoving(true)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-card py-2 text-[13px] font-semibold text-primary"
              >
                <ArrowRightLeft className="size-4" /> <Trans>Move money</Trans>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  void navigate({
                    to: '/categories/$categoryId',
                    params: { categoryId: category.id },
                    search: { month },
                  });
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-card py-2 text-[13px] font-semibold text-primary"
              >
                <Info className="size-4" /> <Trans>Details</Trans>
              </button>
            </>
          }
        />
      </Sheet>
      <CategoryAutoSheet
        opened={auto}
        onClose={() => {
          setAuto(false);
          onClose();
        }}
        month={month}
        category={category}
      />
      {moving && (
        <FullPicker
          title={t('Move money to')}
          options={options}
          value={null}
          onClose={() => setMoving(false)}
          onPick={to => {
            setMoving(false);
            setMoveTo(to);
          }}
        />
      )}
      {moveTo && (
        <AmountKeypadSheet
          title={t('Move from {{name}}', { name: category.name })}
          hint={t('Balance {{amount}}', { amount: formatMoney(balance) })}
          initial={Math.max(0, balance)}
          onClose={() => {
            setMoveTo(null);
            onClose();
          }}
          onDone={amount =>
            void actions.transferCategory
              .mutateAsync({ month, amount, from: category.id, to: moveTo })
              .then(() =>
                undoToast(
                  t('Moved {{amount}}', { amount: formatMoney(amount) }),
                  t('Undo'),
                ),
              )
          }
        />
      )}
    </>
  );
}
