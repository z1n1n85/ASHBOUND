import test from "node:test";
import assert from "node:assert/strict";
import { measureRoutes } from "../src/features/navigation/distances.js";
import { N } from "../src/features/world/grid.js";

test("Nearest is measured along walkable routes with both floor changes", () => {
  const layers = [0,1,2].map(() => {
    const walls = new Uint8Array(N*N).fill(1);
    walls.fill(0, N+1, N+20);
    return { walls, arch: {ramp: []} };
  });
  const stops = [[1,1],[1,8],[0,2],[2,11],[1,13]].map(([level,x],id) => ({level,x,y:1,id}));
  measureRoutes({layers, stops, lift: stops[2], cliff: stops[3]});
  assert.deepEqual(stops[0].routes, [1,3,4]);
  assert.ok(!stops[3].routes.includes(4));
});
