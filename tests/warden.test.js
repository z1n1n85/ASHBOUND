import { test } from "node:test";
import assert from "node:assert/strict";
import { gaze, idlePose } from "../src/features/enemies/warden-motion.js";

test("Door-relative gaze eases between sides and ignores camera rotation", () => {
  for (const [rightX, rightY] of [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ]) {
    const w = { x: 0, y: 0, rightX, rightY };
    const p = { x: rightX - rightY, y: rightY + rightX, angle: 0 };
    assert.equal(gaze(w, p, 0), 0);
    assert.equal(gaze(w, p, 0.35), 3);
    p.angle = Math.PI;
    assert.equal(gaze(w, p, 0.5), 3);
    p.x -= 2 * rightX;
    p.y -= 2 * rightY;
    assert.ok(gaze(w, p, 0.55) > 0);
    assert.equal(gaze(w, p, 1.3), -3);
  }
});
test("All wardens breathe and only the two suspended weights swing", () => {
  for (let z = 0; z < 3; z++) {
    const poses = Array.from({ length: 600 }, (_, n) => idlePose(z, n / 60));
    const lift = poses.map((o) => o.lift),
      swing = poses.map((o) => o.swing);
    assert.equal(Math.max(...lift), 2);
    assert.equal(Math.min(...lift), 0);
    assert.ok(swing.every((n) => Math.abs(n) <= 6));
    assert.ok(z === 1 ? swing.every((n) => n === 0) : Math.min(...swing) < -3 && Math.max(...swing) > 3);
  }
});
