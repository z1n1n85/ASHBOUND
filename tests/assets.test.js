import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const hash = async (path) =>
  createHash("sha256")
    .update(await readFile(new URL("../" + path, import.meta.url)))
    .digest("hex");
test("All ten original reference images are preserved", async () => {
  const files = JSON.parse(await readFile(new URL("../references/manifest.json", import.meta.url)));
  assert.equal(files.length, 10);
  for (const ref of files) assert.equal(await hash("references/" + ref.file), ref.sha256, ref.original);
});
test("The ASHBOUND 2 environment sheet is intact", async () => {
  assert.equal(
    await hash("assets/textures/tiles-v2.png"),
    "6800839f5815633352f4e18e09f80f922c8eb8cd43f174563c75fa02053c5bcc",
  );
});
