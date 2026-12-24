import test from "node:test";
import assert from "node:assert/strict";
import { drawWind, windBands } from "../src/features/world/wind.js";

test("Wind lanes split at walls, row boundaries and direction changes", () => {
  const bands = windBands([1,1,1,1,1,-1,0,0], [0,1,0,0,0,0,0,0], 4);
  assert.deepEqual(bands.map(b => [b.x,b.y,b.length,b.sign]),
    [[0,0,1,1],[2,0,2,1],[0,1,1,1],[1,1,1,-1]]);
});

test("Moving crosswind is visible from calm ground and hidden behind geometry", () => {
  const bands = [{x: 4, y: 8, length: 5, sign: 1}];
  function view(time, limit, direction = 1) {
    const pixels = new Uint32Array(320 * 180);
    drawWind(bands, {x: 6, y: 3}, time, 0, direction, 0.51, 90, 160, 320,
      pixels, new Float32Array(pixels.length).fill(limit));
    return pixels;
  }
  assert.ok(view(0, 20).some(Boolean));
  assert.notDeepEqual(view(0, 20), view(0.2, 20));
  assert.ok(!view(0, 4).some(Boolean));
  assert.ok(!view(0, 20, -1).some(Boolean));
});
