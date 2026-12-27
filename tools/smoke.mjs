import { chromium } from "playwright-core";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { serve } from "./serve.mjs";

async function exercise(browser, url) {
  const page = await browser.newPage();
  const errors = [],
    frames = {};
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  if (url.startsWith("file:"))
    await page.route(/^https?:/, (route) => {
      errors.push(route.request().url());
      return route.abort();
    });
  // Drive the real game loop at the same timestamps in both builds.
  await page.addInitScript(() => {
    window.requestAnimationFrame = (cb) => {
      window.nextFrame = cb;
      return 1;
    };
    window.clock = 0;
  });
  page.on("response", (response) => {
    if (response.status() >= 400) errors.push(response.url());
  });
  await page.goto(url);
  assert.deepEqual(errors, []);
  await page.waitForFunction(() => window.nextFrame != null, null, { polling: 100, timeout: 30000 });
  await page.evaluate(async () => {
    const get = (name) =>
      import((location.protocol === "file:" ? "ashbound/src/" : "/src/") + name + ".js");
    const { start } = await get("core/session"),
      { worldState } = await get("features/world/world"),
      { playState } = await get("features/player/play"),
      { menuState } = await get("ui/menu");
    window.game = { start, worldState, playState, menuState };
  });
  async function check(mode, keys = [], count = 1) {
    for (const key of keys) await page.keyboard.press(key);
    const [actual, image] = await page.evaluate((n) => {
      for (let i = 0; i < n; i++) window.nextFrame((window.clock += 16));
      return [window.game.menuState.mode, document.querySelector("canvas").toDataURL()];
    }, count);
    assert.equal(actual, mode);
    frames[mode] = createHash("sha256").update(image).digest("hex");
  }
  async function approach(kind) {
    await page.evaluate((kind) => {
      const { worldState: w, playState: p } = window.game;
      const { x, y, z } = kind === "station" ? w.stops[0] : w.objects.find((o) => o.kind === kind);
      Object.assign(p.player, { x, y, z });
    }, kind);
  }
  await check("menu");
  await check("intro", ["Enter"]);
  await page.evaluate(() => window.game.start(987));
  await check("play");
  await check("bag", ["Tab"], 18);
  await check("pause", ["Escape", "Escape"]);
  await check("settings", ["ArrowDown", "Enter"]);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await approach("cartograph");
  await check("map", ["m"], 18);
  await page.keyboard.press("Escape");
  await approach("warden");
  await check("shop", ["g"]);
  await page.keyboard.press("Escape");
  await approach("station");
  await check("contact", ["e"]);
  await check("cancelLoad", ["e", "Escape"]);
  assert.equal(new Set(Object.values(frames)).size, Object.keys(frames).length);
  assert.deepEqual(errors, []);
  await page.close();
  return frames;
}

const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" },
);
try {
  const server = await serve(0);
  try {
    const dev = await exercise(browser, "http://127.0.0.1:" + server.address().port + "/");
    const embedded = await exercise(browser, new URL("../dist/ASHBOUND.html", import.meta.url).href);
    assert.deepEqual(embedded, dev);
    console.log("Matching HTTP and standalone frames:", Object.keys(dev).join(", "));
  } finally {
    server.close();
  }
} finally {
  await browser.close();
}
