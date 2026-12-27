import { togglePack } from "../features/inventory/drop.js";
import { scanButton } from "../features/navigation/scan.js";
import { pitchAfter } from "../features/movement/aim.js";
import { initSound, sound, toggleSound } from "../features/audio/audio.js";
import { el } from "../engine/rendering/canvas.js";
import { abs, clamp, hypot } from "../shared/math.js";
import { pointGrid } from "./components/inventory-grid.js";
import { rotate, selectItem } from "../features/inventory/placement.js";
import { swapGun } from "../features/combat/weapons.js";
import { bagState } from "../features/inventory/bag.js";
import { deviceState, axis, btn } from "../features/player/device.js";
import { menuState } from "./menu.js";
import { playState } from "../features/player/play.js";
import { act, pause } from "./navigation.js";
import { fullscreen, lock } from "../engine/input/pointer.js";
import { release } from "../core/transitions.js";

const bindings = {
  PageUp: "up",
  PageDown: "down",
  ArrowUp: "up",
  KeyW: "up",
  ArrowDown: "down",
  KeyS: "down",
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  KeyE: "yes",
  Space: "yes",
  Enter: "go",
  Escape: "back",
  Tab: "bag",
  KeyI: "bag",
  KeyM: "map",
  KeyX: "map",
  KeyQ: "swap",
  KeyR: "swap",
  KeyF: "extra",
  KeyP: "pause",
  KeyG: "trade",
};
function coords(e) {
  let r = el.getBoundingClientRect();
  deviceState.mouseX = ((e.clientX - r.x) * 1280) / r.width;
  deviceState.mouseY = ((e.clientY - r.y) * 720) / r.height;
}
function under() {
  const x = deviceState.mouseX - menuState.slideX;
  const y = deviceState.mouseY - menuState.slideY;
  return [...menuState.clicks]
    .reverse()
    .find((o) => x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h);
}
export function installInput() {
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (bindings[e.code] || e.code.startsWith("Shift")) e.preventDefault();
    deviceState.usingPad = false;
    deviceState.keys.add(e.code);
    if (
      e.repeat &&
      !(
        menuState.mode === "settings" &&
        menuState.settingsTab &&
        ["left", "right"].includes(bindings[e.code])
      )
    )
      return;
    initSound();
    if (e.code === "KeyB" && menuState.mode === "play") return togglePack();
    if (e.code === "KeyZ" && menuState.mode === "play") return scanButton(true);
    if (e.code === "F11") return;
    if (e.code === "KeyV") toggleSound();
    if (e.code === "F10") {
      e.preventDefault();
      fullscreen();
    }
    if (menuState.mode === "play" && /^Digit[1-4]$/.test(e.code)) {
      swapGun(0, +e.code.slice(-1) - 1);
      return;
    }
    if (
      menuState.mode === "play" &&
      [
        "Space",
        "KeyW",
        "KeyA",
        "KeyS",
        "KeyD",
        "PageUp",
        "PageDown",
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
      ].includes(e.code)
    )
      return;
    if (menuState.mode === "map" && ["KeyW", "KeyS"].includes(e.code)) return;
    let k = bindings[e.code];
    if (k) {
      if (k === "go" && menuState.mode !== "bag") k = "yes";
      let old = menuState.mode;
      act(k);
      if (old !== "play" && menuState.mode === "play" && deviceState.unlockOnNext) lock(el);
    }
  });
  window.addEventListener("keyup", (e) => {
    deviceState.keys.delete(e.code);
    if (e.code === "KeyZ" && menuState.mode === "play") scanButton(false);
  });
  window.addEventListener("blur", () => {
    menuState.sliderDrag = null;
    deviceState.keys.clear();
    deviceState.mouseFire = deviceState.mouseAim = false;
    pause();
  });
  document.addEventListener("pointerlockchange", () => {
    if (!document.pointerLockElement && menuState.mode === "play" && !deviceState.usingPad) pause();
  });
  el.onmousemove = (e) => {
    if (menuState.mode === "play") {
      if (document.pointerLockElement === el || e.buttons) {
        deviceState.usingPad = false;
        playState.player.angle += clamp(e.movementX, -180, 180) * 0.0027;
        playState.aim = pitchAfter(playState.aim, -clamp(e.movementY, -180, 180) * 0.0022);
      }
      return;
    }
    coords(e);
    if (menuState.mode === "map" && deviceState.mouseX < 680) {
      menuState.cursorX = deviceState.mouseX;
      menuState.cursorY = deviceState.mouseY;
      deviceState.usingPad = false;
    }
    if (menuState.sliderDrag && e.buttons & 1) {
      menuState.sliderDrag(deviceState.mouseX);
      return;
    }
    if (menuState.mode === "bag" && bagState.hand) {
      if (
        !bagState.drag ||
        hypot(deviceState.mouseX - bagState.drag.x, deviceState.mouseY - bagState.drag.y) > 4
      )
        pointGrid(deviceState.mouseX, deviceState.mouseY);
    }

    let a = under();
    el.style.cursor = a ? "pointer" : "default";
    if (a && a.index != null) {
      menuState.selection = a.index;
      deviceState.usingPad = false;
    }
  };
  el.oncontextmenu = (e) => e.preventDefault();
  el.onmousedown = (e) => {
    initSound();
    coords(e);
    deviceState.usingPad = false;
    if (menuState.mode === "play") {
      if (document.pointerLockElement !== el) {
        lock(el);
        return;
      }
      if (e.button === 0) deviceState.mouseFire = true;
      if (e.button === 2) deviceState.mouseAim = true;
      return;
    }
    if (e.button === 2) {
      if (menuState.mode === "bag") rotate();
      else act("back");
      return;
    }
    if (menuState.mode === "bag" && bagState.hand && pointGrid(deviceState.mouseX, deviceState.mouseY)) {
      selectItem();
      return;
    }

    let a = under();
    if (a) {
      sound(430, 0.075);
      a.f();
      if (menuState.mode === "play") lock(el);
    }
  };
  window.addEventListener("mouseup", (e) => {
    if (e.button === 0) {
      menuState.sliderDrag = null;
      deviceState.mouseFire = false;
      if (menuState.mode === "bag" && bagState.hand && bagState.drag) {
        coords(e);
        if (hypot(deviceState.mouseX - bagState.drag.x, deviceState.mouseY - bagState.drag.y) > 4) {
          if (pointGrid(deviceState.mouseX, deviceState.mouseY)) selectItem();
          else bagState.hand = null;
        }
        bagState.drag = null;
      }
    }
    if (e.button === 2) deviceState.mouseAim = false;
  });
  el.onwheel = (e) => {
    if (menuState.mode === "play") swapGun(Math.sign(e.deltaY));
    else if (menuState.mode === "bag") act(e.deltaY > 0 ? "down" : "up");
  };
}
function controller() {
  let old = deviceState.pad;
  try {
    deviceState.pad = Array.from(navigator.getGamepads?.() || []).find((p) => p?.connected);
  } catch {
    deviceState.pad = null;
  }
  if (!deviceState.pad) {
    if (old && deviceState.usingPad) {
      pause();
      deviceState.usingPad = false;
    }
    deviceState.padLast = [];
    return;
  }
  if (deviceState.padLast[8] && !btn(8) && menuState.mode === "play") scanButton(false);
  let names = [
    "yes",
    "back",
    "extra",
    "swap",
    "gunPrev",
    "gunNext",
    null,
    null,
    null,
    "pause",
    null,
    null,
    "up",
    "down",
    "left",
    "right",
    "",
    "up",
    "down",
    "left",
    "right",
  ];
  let now = names.map((k, i) =>
    i < 17 ? btn(i) : [axis(1) < -0.55, axis(1) > 0.55, axis(0) < -0.55, axis(0) > 0.55][i - 17],
  );
  if (abs(axis(0)) + abs(axis(1)) + abs(axis(2)) + abs(axis(3)) > 0.12) deviceState.usingPad = true;
  for (let i = 0; i < now.length; i++) {
    if (!now[i]) continue;
    let fresh = !deviceState.padLast[i];
    if (fresh) {
      deviceState.usingPad = true;
      initSound();
      if (document.pointerLockElement) release();
    }
    if (fresh || (i >= 12 && playState.time > deviceState.hold[i])) {
      if (menuState.mode === "map" && i >= 17) continue;
      let k = names[i];
      deviceState.hold[i] = playState.time + (fresh ? 0.34 : 0.125);
      if (i === 8 && menuState.mode === "play") scanButton(true);
      if (i === 9 && menuState.mode === "bag") k = "go";
      if (i === 3 && menuState.mode === "play") k = "bag";
      if (k && (menuState.mode !== "play" || i < 12)) act(k);
    }
  }
  deviceState.padLast = now;
}

export { controller, under };
