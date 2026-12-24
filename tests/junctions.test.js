import assert from "node:assert/strict";
import { test } from "node:test";
import { N, D, cell, center } from "../src/features/world/grid.js";
import { geometry } from "../src/engine/physics/geometry.js";
import { junctions, postRadius } from "../src/generation/world/junctions.js";

function crossing() {
  const n = 8 * N + 8;
  const walls = new Uint8Array(N * N).fill(1);
  for (let y = 1; y <= 15; y++) walls.fill(0, y * N + 1, y * N + 16);
  const world = { walls, zone: new Uint8Array(N * N).fill(1), objects: [], enemies: [] };
  const arch = { sites: [center(n + 5), center(n - 6 * N)], nodes: [center(n)],
    room: [], deck: [], ramp: [], courts: [] };
  return { n, arch, world };
}

test("A central sign leaves a path on both sides and stays put when a shortcut opens", () => {
  const { n, arch, world } = crossing();
  world.walls[n + 3] = 1;
  junctions(arch, world);
  assert.equal(cell(arch.posts[0]), n);
  const back = geometry.flood(world.walls, N, D, arch.obstacles, n - 1);
  assert.equal(back[n], 0);
  assert.ok(back[n + 1] > 0);
  world.walls[n + 3] = 0;
  junctions(arch, world);
  const [post] = arch.posts;
  assert.equal(cell(post), n);
  assert.deepEqual(post.arms.map(a => a.d), [1, -N]);
  assert.ok(postRadius(post, .4) < postRadius(post, .8));
  assert.equal(postRadius(post, 1.6), 0);
});

test("No sign in a bottleneck or on a switch", () => {
  const { n, arch, world } = crossing();
  world.walls[n - N + 1] = 1;
  junctions(arch, world);
  assert.equal(arch.posts.length, 0);
  delete arch.posts;
  world.walls[n - N + 1] = 0;
  world.objects.push({ ...center(n), kind: "switch" });
  junctions(arch, world);
  assert.equal(arch.posts.length, 0);
});

test("Only a third of eligible crossings get signs, even after refreshing routes", () => {
  const { arch, world } = crossing();
  for (let y=1; y<N-1; y++) world.walls.fill(0, y*N+1, y*N+N-1);
  arch.nodes = Array.from({length: 12}, (_, i) => center(8 + i%4*16 + N*(8+Math.floor(i/4)*16)));
  junctions(arch, world);
  const positions = arch.posts.map(cell);
  assert.equal(positions.length, 4);
  junctions(arch, world);
  assert.deepEqual(arch.posts.map(cell), positions);
});
