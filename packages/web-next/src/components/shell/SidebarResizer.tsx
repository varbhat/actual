import type { PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';

/** Drag handle on the sidebar's right edge (Actual's resizable sidebar). */
export function SidebarResizer({
  width,
  onResize,
}: {
  width: number;
  onResize: (w: number) => void;
}) {
  const { t } = useTranslation();
  const start = (e: PointerEvent) => {
    e.preventDefault();
    const x0 = e.clientX;
    const move = (ev: globalThis.PointerEvent) =>
      onResize(Math.min(420, Math.max(200, width + ev.clientX - x0)));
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
      aria-label={t('Resize sidebar')}
      onPointerDown={start}
      onDoubleClick={() => onResize(260)}
      className="absolute top-0 right-0 h-full w-1.5 cursor-col-resize touch-none hover:bg-shell-active/60"
    />
  );
}
