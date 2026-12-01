// Dashboard grid layout (12 columns × 100px rows, like Actual's
// react-grid-layout setup) with vertical compaction.
export const COLS = 12;
export const ROW_HEIGHT = 100;
export const GAP = 16;

export type Box = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

function overlaps(a: Box, b: Box) {
  return (
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height
  );
}

/** Moves every box up as far as it goes; `pinned` keeps its place. */
export function compact(boxes: Box[], pinned?: string): Box[] {
  const sorted = [...boxes].sort((a, b) =>
    a.id === pinned ? -1 : b.id === pinned ? 1 : a.y - b.y || a.x - b.x,
  );
  const placed: Box[] = [];
  for (const box of sorted) {
    const b = { ...box, x: Math.max(0, Math.min(COLS - box.width, box.x)) };
    if (b.id !== pinned) {
      b.y = 0;
      while (placed.some(p => overlaps(p, b))) b.y++;
    } else {
      b.y = Math.max(0, b.y);
    }
    placed.push(b);
  }
  return placed;
}
