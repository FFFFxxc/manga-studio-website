type Box = { x: number; y: number; width: number; height: number };

function anchors(start: number, size: number) {
  return [start, start + size / 2, start + size];
}

function nearest(values: number[], targets: number[], tolerance: number) {
  let match: { delta: number; guide: number } | undefined;
  for (const guide of targets) {
    for (const value of values) {
      const delta = guide - value;
      if (Math.abs(delta) <= tolerance && (!match || Math.abs(delta) < Math.abs(match.delta))) {
        match = { delta, guide };
      }
    }
  }
  return match;
}

/** All bounds are in document preview coordinates. Keep the catch radius in screen pixels. */
export function rasterGuides(box: Box, targets: Box[], zoom: number) {
  return {
    x: nearest(anchors(box.x, box.width), targets.flatMap(t => anchors(t.x, t.width)), 5 / zoom),
    y: nearest(anchors(box.y, box.height), targets.flatMap(t => anchors(t.y, t.height)), 5 / zoom),
  };
}

type DragPoint = { x: number; y: number; axis?: 'x' | 'y' };

export function constrainDrag(start: DragPoint, point: DragPoint, shift: boolean): DragPoint {
  if (!shift || (!start.axis && point.x === start.x && point.y === start.y)) return point;
  const axis = start.axis ?? (Math.abs(point.x - start.x) >= Math.abs(point.y - start.y) ? 'x' : 'y');
  return axis === 'x' ? { x: point.x, y: start.y, axis } : { x: start.x, y: point.y, axis };
}

// Konva supplies transformer bounds in screen pixels, independent of zoom.
export function snapRasterCorner<T extends Box>(box: T, page: Box, corner: string, free: boolean) {
  const left = corner.endsWith('left');
  const top = corner.startsWith('top');
  const x = left ? box.x : box.x + box.width;
  const y = top ? box.y : box.y + box.height;
  const dx = nearest([x], [page.x, page.x + page.width], 8);
  const dy = nearest([y], [page.y, page.y + page.height], 8);
  let dw = (left ? -1 : 1) * (dx?.delta ?? 0);
  let dh = (top ? -1 : 1) * (dy?.delta ?? 0);
  if (!free) {
    // Use the smallest proportional correction and pin the opposite corner.
    if (dx && (!dy || Math.abs(dw / box.width) <= Math.abs(dh / box.height))) {
      dh = dw * box.height / box.width;
    } else {
      dw = dh * box.width / box.height;
    }
  }
  return {
    ...box,
    x: left ? box.x - dw : box.x,
    y: top ? box.y - dh : box.y,
    width: box.width + dw,
    height: box.height + dh,
  };
}
