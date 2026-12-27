import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { posix as path } from "node:path";
import ts from "typescript";

const root = new URL("../src/", import.meta.url);
test("The ES module graph is acyclic and engine and simulation boundaries stay intact", () => {
  const graph = new Map();
  for (const entry of readdirSync(root, { recursive: true })) {
    const file = entry.replaceAll("\\", "/");
    if (!file.endsWith(".js")) continue;
    const source = readFileSync(new URL(file, root), "utf8");
    const imports = ts
      .preProcessFile(source, true, true)
      .importedFiles.map(({ fileName }) => path.join(path.dirname(file), fileName));
    graph.set(file, imports);
    for (const dep of imports) {
      const edge = file + " -> " + dep;
      if (file.startsWith("engine/")) assert.match(dep, /^(engine|shared)\//, edge);
      if (file.startsWith("shared/")) assert.match(dep, /^shared\//, edge);
      if (file.startsWith("content/"))
        assert.match(dep, /^(content\/|shared\/|engine\/rendering\/colors\.js$)/, edge);
      if (/^features\/(combat|enemies|inventory|movement|trading|contracts|player)\//.test(file))
        assert.doesNotMatch(
          dep,
          /^(generation\/artwork|ui\/(screens|components)|engine\/rendering\/canvas)/,
          edge,
        );
    }
  }
  const done = new Set(),
    stack = [];
  function walk(file) {
    if (done.has(file)) return;
    assert.ok(graph.has(file), "Missing " + file);
    assert.ok(!stack.includes(file), [...stack, file].join(" -> "));
    stack.push(file);
    for (const dep of graph.get(file)) walk(dep);
    stack.pop();
    done.add(file);
  }
  for (const file of graph.keys()) walk(file);
});
