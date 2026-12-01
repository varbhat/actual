import type { PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';

/** Drag the right edge of a register header to resize that column; double-click resets. */
export function ColumnResizer({
  onResize,
  onReset,
}: {
  onResize: (width: number) => void;
  onReset: () => void;
}) {
  const { t } = useTranslation();
  const start = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const cell = e.currentTarget.parentElement;
    if (!cell) return;
    const x0 = e.clientX;
    const w0 = cell.getBoundingClientRect().width;
    const move = (ev: globalThis.PointerEvent) =>
      onResize(Math.max(80, Math.min(600, Math.round(w0 + ev.clientX - x0))));
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={t('Resize column')}
      onPointerDown={start}
      onDoubleClick={onReset}
      className="absolute top-1 right-0 bottom-1 w-1.5 cursor-col-resize touch-none rounded hover:bg-primary/40"
    />
  );
}
