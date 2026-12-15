import { expect, it } from 'vitest';
import { rasterGuides } from '@/utils/rasterGuides';
import { layerDropIndex } from '@/utils/layerOrder';

const page = { x: 0, y: 0, width: 800, height: 600 };

it('aligns the nearest edge and center independently across visible targets', () => {
  const other = { x: 98, y: 100, width: 100, height: 100 };
  expect(rasterGuides({ x: 201, y: 246, width: 100, height: 100 }, [page, other], 1))
    .toEqual({ x: { delta: -3, guide: 198 }, y: { delta: 4, guide: 300 } });
});

it('keeps the snap tolerance in screen pixels', () => {
  const box = { x: 3, y: -2, width: 100, height: 100 };
  expect(rasterGuides(box, [page], 2)).toEqual({ x: undefined, y: { delta: 2, guide: 0 } });
  expect(rasterGuides(box, [page], 0.5).x?.delta).toBe(-3);
});

it.each([
  [0, 3, true, 3], [0, 3, false, 2], [3, 0, true, 1], [3, 0, false, 0],
  [1, 1, true, 1], [1, 1, false, 1], [2, 1, true, 2], [1, 2, false, 1],
] as const)('drops %i relative to %i (above %s) at %i', (from, row, above, expected) => {
  expect(layerDropIndex(from, row, above)).toBe(expected);
});
