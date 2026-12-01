import { amountToInteger } from '@actual-app/core/shared/util';

import { cn } from '#components/ui/cn';
import { formatMoney } from '#lib/format';

// Same sizing rule as desktop-client's FormulaResult: in dynamic mode the text
// scales with the card (container query units), else a fixed pixel size.
const FONT_SIZE_SCALE_FACTOR = 1.6;
const CONTAINER_MARGIN = 8;

export function FormulaResult({
  value,
  loading,
  error,
  fontSizeMode = 'dynamic',
  staticFontSize = 32,
  customColor,
}: {
  value: number | string | null;
  loading: boolean;
  error: string | null;
  fontSizeMode?: 'dynamic' | 'static';
  staticFontSize?: number;
  customColor?: string | null;
}) {
  const display = error
    ? error
    : value == null
      ? ''
      : typeof value === 'number'
        ? formatMoney(amountToInteger(value))
        : String(value);
  const lines = display.split(/\r?\n/);
  const longest = Math.max(...lines.map(l => l.length), 1);
  const fontSize =
    fontSizeMode === 'static'
      ? `${staticFontSize}px`
      : `min(${(FONT_SIZE_SCALE_FACTOR * 100) / longest}cqi, calc((100cqb - ${CONTAINER_MARGIN * 2}px) / ${lines.length}))`;
  return (
    <div
      className="flex min-h-0 w-full flex-1"
      style={{ containerType: 'size' }}
    >
      {loading ? (
        <div className="m-auto h-8 w-2/3 animate-pulse rounded-lg bg-surface-2" />
      ) : (
        <div
          aria-label={display}
          className={cn(
            'flex size-full items-center justify-center tabular-nums',
            !customColor && (error ? 'text-danger' : 'text-ink'),
          )}
          style={{
            fontSize,
            lineHeight: 1,
            margin: `${CONTAINER_MARGIN}px 0`,
            color: customColor ?? undefined,
          }}
        >
          <span
            aria-hidden
            className="privacy-blur text-center break-words whitespace-pre-wrap"
          >
            {display}
          </span>
        </div>
      )}
    </div>
  );
}
