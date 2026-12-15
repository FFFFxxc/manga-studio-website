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
