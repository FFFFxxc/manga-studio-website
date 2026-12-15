import { expect, it } from 'vitest';
import { constrainDrag, snapRasterCorner } from '../utils/rasterGuides';

it('locks the dominant direction until Shift is released', () => {
  const start = { x: 10, y: 30 };
  const horizontal = constrainDrag(start, { x: -5, y: 32 }, true);
  expect(horizontal).toEqual({ x: -5, y: 30, axis: 'x' });
  const locked = { ...start, axis: horizontal.axis };
  const point = { x: 11, y: -50 };
  expect(constrainDrag(locked, point, true)).toEqual({ x: 11, y: 30, axis: 'x' });
  expect(constrainDrag(locked, point, false)).toEqual(point);
  expect(constrainDrag(start, point, true)).toEqual({ x: 10, y: -50, axis: 'y' });
});

const page = { x: 120, y: 80, width: 300, height: 450 };

it.each(['top-left', 'top-right', 'bottom-left', 'bottom-right'])('snaps %s while preserving proportions', corner => {
  const x = corner.endsWith('left') ? 124 : 120;
  const y = corner.startsWith('top') ? 86 : 80;
  expect(snapRasterCorner({ x, y, width: 296, height: 444 }, page, corner, false)).toEqual(page);
});

it('snaps each edge independently with Shift and releases outside the tolerance', () => {
  const box = { ...page, width: 305, height: 443 };
  expect(snapRasterCorner(box, page, 'bottom-right', true)).toEqual(page);
  const far = { ...page, width: 310, height: 465 };
  expect(snapRasterCorner(far, page, 'bottom-right', false)).toEqual(far);
});
