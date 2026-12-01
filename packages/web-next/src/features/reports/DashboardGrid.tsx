import { useEffect, useRef, useState } from 'react';
import ReactGridLayout from 'react-grid-layout';
import type { Layout } from 'react-grid-layout';
import { useTranslation } from 'react-i18next';

// 12-column dashboard grid on react-grid-layout (what desktop-client uses):
// in edit mode cards are dragged by their header and resized from the bottom
// corners and the side/bottom edges; the dragged card follows the pointer
// while the others animate around a placeholder. The layout is saved with
// `dashboard-update` when the pointer is released. Phones get one column.
// None of the library's CSS is used: it positions cards inline, and the
// states it adds (dragging, resizing, placeholder) are styled with Tailwind
// below; resize grips are our own DashboardResizeHandle.
import { useNavigate } from '@tanstack/react-router';

import { useCustomReports, useDashboardActions } from './dashboard';
import type { Widget } from './dashboard';
import { DashboardResizeHandle } from './DashboardResizeHandle';
import { COLS, GAP, ROW_HEIGHT } from './layout';
import { MarkdownEditDialog } from './MarkdownEditDialog';
import { REPORT_PATH } from './reportNames';
import { WidgetBody } from './widgets/WidgetBody';
import { WidgetFrame } from './widgets/WidgetFrame';
import { WidgetMenu } from './widgets/WidgetMenu';
import { widgetTitle } from './widgets/widgetTitle';

const RESIZE_HANDLES = ['se', 'sw', 'e', 'w', 's'] as const;

// Grid container + the placeholder react-grid-layout renders while dragging.
const GRID_CLASS = [
  'relative transition-[height] duration-200',
  '[&_.react-grid-placeholder]:z-[2] [&_.react-grid-placeholder]:rounded-2xl',
  '[&_.react-grid-placeholder]:bg-primary/15 [&_.react-grid-placeholder]:select-none',
  '[&_.react-grid-placeholder]:transition-[transform,width,height] [&_.react-grid-placeholder]:duration-100',
  '[&_.placeholder-resizing]:transition-none',
].join(' ');

// A card: other cards glide into place; the one being dragged or resized
// follows the pointer with no transition and sits on top.
const ITEM_CLASS = [
  'transition-[transform,width,height] duration-200 ease-out hover:z-[1]',
  '[&.react-draggable-dragging]:z-20 [&.react-draggable-dragging]:cursor-grabbing',
  '[&.react-draggable-dragging]:rounded-2xl [&.react-draggable-dragging]:shadow-pop',
  '[&.react-draggable-dragging]:transition-none [&.react-draggable-dragging]:will-change-transform',
  '[&.resizing]:z-20 [&.resizing]:transition-none',
].join(' ');

export function DashboardGrid({
  widgets,
  editing,
}: {
  widgets: Widget[];
  editing: boolean;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const actions = useDashboardActions();
  const { data: reports } = useCustomReports();
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [editingText, setEditingText] = useState<Widget | null>(null);
  // Heights while a card is being resized, so its chart follows live.
  const [liveHeights, setLiveHeights] = useState<Record<string, number>>({});

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const narrow = width > 0 && width < 720;
  const layout: Layout = widgets.map(w => ({
    i: w.id,
    x: w.x,
    y: w.y,
    w: w.width,
    h: w.height,
    minW: 2,
    minH: 1,
  }));

  const save = (next: Layout) => {
    const changed = next.flatMap(item => {
      const w = widgets.find(x => x.id === item.i);
      if (
        !w ||
        (w.x === item.x &&
          w.y === item.y &&
          w.width === item.w &&
          w.height === item.h)
      ) {
        return [];
      }
      return [
        { id: item.i, x: item.x, y: item.y, width: item.w, height: item.h },
      ];
    });
    if (changed.length) actions.updateLayout.mutate(changed);
  };

  const card = (w: Widget, rows: number) => {
    const reportName =
      w.type === 'custom-report'
        ? reports?.find(r => r.id === w.meta.id)?.name
        : undefined;
    // Formula cards can hide their title (Actual's "Show title").
    const title =
      w.type === 'formula-card' && w.meta?.showTitle === false
        ? ''
        : widgetTitle(w, t, reportName);
    const height = liveHeights[w.id] ?? rows * ROW_HEIGHT + (rows - 1) * GAP;
    const path = REPORT_PATH[w.type];
    const open = path
      ? () =>
          void navigate({
            to: path,
            search:
              w.type === 'custom-report'
                ? { id: w.meta.id, widget: w.id }
                : { widget: w.id },
          } as never)
      : undefined;
    return (
      <WidgetFrame
        title={title}
        editing={editing && !narrow}
        onOpen={open}
        menu={
          <WidgetMenu
            widget={w}
            title={title}
            onEditText={
              w.type === 'markdown-card' ? () => setEditingText(w) : undefined
            }
          />
        }
      >
        <WidgetBody widget={w} height={height - 48} />
      </WidgetFrame>
    );
  };

  const ordered = [...widgets].sort((a, b) => a.y - b.y || a.x - b.x);
  return (
    <div ref={ref}>
      {narrow ? (
        <div className="flex flex-col gap-4">
          {ordered.map(w => (
            <div
              key={w.id}
              style={{ height: w.height * ROW_HEIGHT + (w.height - 1) * GAP }}
            >
              {card(w, w.height)}
            </div>
          ))}
        </div>
      ) : (
        width > 0 && (
          <ReactGridLayout
            width={width}
            className={GRID_CLASS}
            layout={layout}
            gridConfig={{
              cols: COLS,
              rowHeight: ROW_HEIGHT,
              margin: [GAP, GAP],
              containerPadding: [0, 0],
            }}
            dragConfig={{
              enabled: editing,
              handle: '.widget-drag-handle',
              cancel: '.widget-no-drag',
            }}
            resizeConfig={{
              enabled: editing,
              handles: editing ? RESIZE_HANDLES : [],
              handleComponent: (axis, handleRef) => (
                <DashboardResizeHandle axis={axis} handleRef={handleRef} />
              ),
            }}
            onResize={(_l, _o, item) => {
              if (item) {
                setLiveHeights(h => ({
                  ...h,
                  [item.i]: item.h * ROW_HEIGHT + (item.h - 1) * GAP,
                }));
              }
            }}
            onDragStop={next => save(next)}
            onResizeStop={next => {
              setLiveHeights({});
              save(next);
            }}
          >
            {widgets.map(w => (
              <div key={w.id} className={ITEM_CLASS}>
                {card(w, w.height)}
              </div>
            ))}
          </ReactGridLayout>
        )
      )}
      <MarkdownEditDialog
        widget={editingText}
        onClose={() => setEditingText(null)}
      />
    </div>
  );
}
