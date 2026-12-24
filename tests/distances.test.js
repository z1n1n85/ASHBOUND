import test from "node:test";
import assert from "node:assert/strict";
import { measureRoutes } from "../src/features/navigation/distances.js";
import { N } from "../src/features/world/grid.js";

test("Nearest is measured on the single walkable map", () => {
  const walls=new Uint8Array(N*N).fill(1);
  walls.fill(0,N+1,N+20);
  const stops=[1,8,2,11,13].map((x,id)=>({level:1,x,y:1,id}));
  measureRoutes({layers:[null,{walls}],stops});
  assert.deepEqual(stops[0].routes,[1,3,4]);
  assert.ok(!stops[3].routes.includes(4));
});
