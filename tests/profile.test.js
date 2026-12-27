import test from "node:test";
import assert from "node:assert/strict";
import { loadProfile, saveBest } from "../src/core/profile.js";
import { profileState } from "../src/core/state/profile.js";
import { soundState } from "../src/core/state/sound.js";
import { viewState, setFov } from "../src/core/state/view.js";
import { setVolume, toggleMusic } from "../src/features/audio/audio.js";
import { playState } from "../src/features/player/play.js";
test("Profile round-trips through existing storage keys and tolerates blocked storage", (t) => {
  const old = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    if (old) Object.defineProperty(globalThis, "localStorage", old);
    else delete globalThis.localStorage;
  });
  const map = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, String(v)) },
  });
  playState.run = { quality: 95, delivered: 1, kills: 2, deaths: 0 };
  saveBest();
  setFov(105);
  setVolume(65);
  toggleMusic();
  viewState.fov = 85;
  soundState.volume = 100;
  soundState.musicEnabled = true;
  profileState.best = 0;
  loadProfile();
  assert.deepEqual(
    [profileState.best, viewState.fov, soundState.volume, soundState.musicEnabled],
    [9560, 105, 65, false],
  );
  map.set("ashFov", "500");
  map.set("ashVolume", "NaN");
  loadProfile();
  assert.equal(viewState.fov, 105);
  assert.equal(soundState.volume, 65);
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      throw Error("blocked");
    },
  });
  assert.doesNotThrow(() => {
    loadProfile();
    setFov(90);
    saveBest();
  });
});
