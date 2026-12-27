import test from "node:test";
import assert from "node:assert/strict";
import { PNG } from "pngjs";
import { readFile } from "node:fs/promises";
import { pack } from "../tools/atlases.mjs";
import { sprites } from "../src/content/sprites.js";
import { register } from "../src/content/registry.js";
test("Every registered frame, including transparent edges, survives packing byte-for-byte", async () => {
  for (const group of new Set(sprites.map((s) => s.group))) {
    const frames = await Promise.all(
      sprites
        .filter((s) => s.group === group)
        .map(async (meta) => ({
          meta,
          png: PNG.sync.read(
            await readFile(new URL("../assets/sprites/" + meta.key + ".png", import.meta.url)),
          ),
        })),
    );
    const { png, entries } = pack(frames);
    const atlas = PNG.sync.read(png);
    for (const { meta, png: source } of frames) {
      const { x, y, w, h, ...fields } = entries[meta.key];
      assert.deepEqual(fields, meta);
      assert.deepEqual([w, h], [source.width, source.height]);
      const copy = new PNG({ width: w, height: h });
      PNG.bitblt(atlas, copy, x, y, w, h, 0, 0);
      assert.deepEqual(copy.data, source.data, meta.key);
    }
  }
});
test("Frame keys, offsets and anchors are stable regardless of enumeration order", () => {
  const png = new PNG({ width: 4, height: 3 });
  png.data.fill(55);
  const frames = ["left", "right"].map((direction) => ({
    png,
    meta: { key: "test-" + direction, frame: 2, direction, anchor: [0.25, 1], offset: [-3, 2] },
  }));
  const a = pack(frames);
  assert.deepEqual(a, pack(frames.reverse()));
  assert.deepEqual(a.entries["test-left"].offset, [-3, 2]);
  assert.throws(() => pack([...frames, ...frames]), /Duplicate/);
});
test("Content registration detects missing, duplicate and invalid definitions", () => {
  const row = { id: "test", hp: 1 };
  const from = (rows) => register("test", rows, (q) => q.hp > 0);
  assert.throws(() => from([row, row]), /duplicate/);
  assert.throws(() => from([{ ...row, hp: 0 }]), /invalid/);
  assert.throws(() => from([row]).get("absent"), /missing/);
});
