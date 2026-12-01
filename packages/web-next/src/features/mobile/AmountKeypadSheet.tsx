import { useState } from 'react';
import type { ReactNode } from 'react';

import { formatMoney } from '#lib/format';

import { Keypad } from './Keypad';
import { display, evaluate, press, toExpr } from './keypad';
import { Sheet } from './Sheet';

/** Asks for an amount with the calculator keypad (move / cover flows). */
export function AmountKeypadSheet({
  title,
  hint,
  initial,
  onDone,
  onClose,
}: {
  title: ReactNode;
  hint?: ReactNode;
  /** Starting amount in cents. */
  initial: number;
  onDone: (cents: number) => void;
  onClose: () => void;
}) {
  const [expr, setExpr] = useState(initial > 0 ? toExpr(initial) : '');
  return (
    <Sheet opened onClose={onClose} title={title}>
      <div className="px-4 pb-3">
        {hint && <div className="text-[13px] text-ink-muted">{hint}</div>}
        <div className="privacy-blur mt-1 text-right text-3xl font-bold text-primary tabular-nums">
          {expr ? display(expr, formatMoney) : formatMoney(0)}
        </div>
      </div>
      <Keypad
        onKey={k => setExpr(press({ expr }, k).expr)}
        onDone={() => {
          const cents = evaluate(expr) ?? 0;
          if (cents > 0) onDone(cents);
          onClose();
        }}
      />
    </Sheet>
  );
}
