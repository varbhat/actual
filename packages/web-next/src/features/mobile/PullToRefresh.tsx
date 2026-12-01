import type { PointerEvent, ReactNode } from 'react';
import { useRef, useState } from 'react';

// Pull down at the top of a list to sync (Actual's mobile PullToRefresh).
import { useQueryClient } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';

import { cn } from '#components/ui/cn';
import { syncNow } from '#lib/syncState';

export function PullToRefresh({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const queryClient = useQueryClient();
  const ref = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);
  const [pull, setPull] = useState(0);
  const [busy, setBusy] = useState(false);
  const down = (e: PointerEvent) => {
    start.current =
      (ref.current?.scrollTop ?? 0) <= 0 && e.pointerType !== 'mouse'
        ? e.clientY
        : null;
  };
  const move = (e: PointerEvent) => {
    if (start.current == null) return;
    setPull(Math.max(0, Math.min(90, (e.clientY - start.current) / 2)));
  };
  const up = async () => {
    const pulled = pull;
    start.current = null;
    setPull(0);
    if (pulled < 60 || busy) return;
    setBusy(true);
    try {
      await syncNow().catch(() => undefined);
      await queryClient.invalidateQueries();
    } finally {
      setBusy(false);
    }
  };
  return (
    <div
      ref={ref}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={() => void up()}
      onPointerCancel={() => void up()}
      className={cn('min-h-0 flex-1 overflow-y-auto', className)}
    >
      {(pull > 0 || busy) && (
        <div
          className="flex justify-center"
          style={{ height: busy ? 40 : pull }}
        >
          <RefreshCw
            className={cn('mt-2 size-5 text-primary', busy && 'animate-spin')}
            style={{ transform: busy ? undefined : `rotate(${pull * 4}deg)` }}
          />
        </div>
      )}
      {children}
    </div>
  );
}
