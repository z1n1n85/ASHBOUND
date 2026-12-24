import { beings } from "../../generation/artwork/load.js";
import { view } from "../../generation/artwork/world.js";
import { setVolume, toggleMusic, toggleSound } from "../../features/audio/audio.js";
import { g } from "../../engine/rendering/canvas.js";
import { amber, grey, ice, ink, milk, rect, white } from "../../engine/rendering/draw.js";
import { label } from "../../engine/rendering/font.js";
import { renderWorld } from "../../features/world/render.js";
import { deviceState } from "../../features/player/device.js";
import { menuState } from "../menu.js";
import { soundState } from "../../core/state/sound.js";
import { focalLength, maxFov, normalFov, setFov, viewState } from "../../core/state/view.js";
import { inscription, relief, trim } from "../components/frames.js";
import { eclipseStill } from "./intro.js";
import { fullscreen, menu } from "../navigation.js";
import { controlsTable } from "./screens.js";
import { backdrop, hot, keyName, logo, simpleBtn } from "../components/widgets.js";

function selectTab(tab) {
  menuState.settingsTab = tab;
  menuState.sliderDrag = null;
  menuState.selection = 0;
}
function back() {
  menu(menuState.previous);
  menuState.selection = menuState.returnSelection;
}
const sliders = [
  {
    name: "УГОЛ ОБЗОРА",
    min: normalFov,
    max: maxFov,
    step: 1,
    unit: "°",
    read: () => viewState.fov,
    set: setFov,
  },
  {
    name: "ОБЩАЯ ГРОМКОСТЬ",
    min: 0,
    max: 100,
    step: 5,
    unit: "%",
    read: () => (soundState.enabled ? soundState.volume : 0),
    set: setVolume,
  },
];
function adjust(row, direction) {
  row.set(row.read() + direction * row.step);
}
export function settingsKey(k, dx, dy) {
  if (k === "back" || k === "pause") return back();
  if (["gunNext", "gunPrev", "bag"].includes(k)) return selectTab(1 - menuState.settingsTab);
  if (!menuState.settingsTab) {
    if (dx || k === "yes") selectTab(1);
    return;
  }
  const count = sliders.length + 1;
  if (dy) menuState.selection = (menuState.selection + dy + count) % count;
  const row = sliders[menuState.selection];
  if (!row) {
    if (k === "yes" || (dx && dx > 0 !== soundState.musicEnabled)) toggleMusic();
    return;
  }
  if (dx) adjust(row, dx);
  if (k === "yes" && menuState.selection === 1) toggleSound();
}

function slider(row, i) {
  const y = 246 + i * 146,
    on = menuState.selection === i,
    v = row.read(),
    range = row.max - row.min;
  const x = 156,
    width = 450,
    knob = x + (width * (v - row.min)) / range;
  relief(56, y - 59, 646, 126, on ? "lit" : "button");
  inscription(row.name, 90, y - 23, 21, on ? white : milk);
  label(v + row.unit, 667, y - 23, 25, on ? ice : amber, "right");
  hot(
    56,
    y - 59,
    646,
    126,
    () => {
      menuState.selection = i;
    },
    i,
  );
  rect(x, y + 21, width, 8, "#0a0b10");
  rect(x, y + 21, knob - x, 8, on ? ice : amber);
  for (let j = 0; j <= range / row.step; j++)
    rect(x + (width * j * row.step) / range, y + 34, 2, j % 5 === 0 ? 9 : 4, grey);
  rect(knob - 9, y + 8, 18, 34, ink);
  rect(knob - 6, y + 11, 12, 28, on ? white : amber);
  for (const dir of [-1, 1]) {
    const cx = dir < 0 ? 109 : 654;
    label(dir < 0 ? "−" : "+", cx, y + 24, 31, on ? white : amber, "center");
    hot(cx - 32, y - 4, 64, 58, () => adjust(row, dir), i);
  }
  hot(
    x - 14,
    y - 5,
    width + 28,
    60,
    () => {
      menuState.sliderDrag = (mouseX) =>
        row.set(row.min + Math.round(((mouseX - x) * range) / width / row.step) * row.step);
      menuState.sliderDrag(deviceState.mouseX);
    },
    i,
  );
}

function musicSwitch() {
  const index = sliders.length,
    selected = menuState.selection === index;
  relief(56, 479, 646, 92, selected ? "lit" : "button");
  inscription("МУЗЫКА", 90, 525, 21, selected ? white : milk);
  hot(56, 479, 646, 92, toggleMusic, index);
  for (const [i, name] of ["ВЫКЛ", "ВКЛ"].entries()) {
    const active = Boolean(i) === soundState.musicEnabled,
      x = 409 + i * 132;
    rect(x, 503, 125, 44, active ? (selected ? ice : amber) : ink);
    label(name, x + 62, 525, 19, active ? ink : grey, "center");
    hot(
      x,
      503,
      125,
      44,
      () => {
        if (!active) toggleMusic();
      },
      index,
    );
  }
}

// Show the paused scene or a fixed composition without starting a run.
function preview(paused) {
  const x = 746,
    y = 232,
    w = 464,
    h = 261;
  relief(x - 14, y - 14, w + 28, h + 28, "button");
  g.save();
  g.imageSmoothingEnabled = false;
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.translate(x + w / 2, y + h / 2);
  if (paused) g.drawImage(view, -w / 2, -h / 2, w, h);
  else {
    const f = focalLength(w);
    g.drawImage(eclipseStill(), -400, -175, 800, 330);
    rect(-w / 2, 31, w, 112, ink);
    for (const [offset, index, size] of [
      [-1.11, 4, 0.65],
      [1.12, 8, 0.53],
      [0, 6, 0.88],
    ]) {
      const sprite = beings[index],
        height = size * f,
        width = (height * sprite.width) / sprite.height;
      g.drawImage(sprite, offset * f - width / 2, 0.38 * f - height, width, height);
    }
  }
  for (const d of [-1, 1]) {
    rect(d * 10 - 3, -1, 6, 2, white);
    rect(-1, d * 10 - 3, 2, 6, white);
  }
  g.restore();
  trim(x - 3, y - 3, w + 6, h + 6);
  const fov = viewState.fov;
  label(
    fov === normalFov ? "ОБЫЧНЫЙ" : fov === maxFov ? "QUAKE PRO" : "ОБЗОР  " + fov + "°",
    978,
    545,
    21,
    amber,
    "center",
  );
}

let previewFov;
export function settingsScreen() {
  const tab = menuState.settingsTab,
    paused = menuState.previous === "pause";
  if (!tab || !paused) previewFov = undefined;
  else if (previewFov !== viewState.fov) {
    renderWorld();
    previewFov = viewState.fov;
  }
  backdrop(0.91);
  relief(22, 13, 1236, 692, "vault");
  logo(56, 45);
  inscription("НАСТРОЙКИ", 132, 56, 31, white);
  label(keyName("TAB", "LB / RB") + "   ВКЛАДКИ", 1224, 56, 17, amber, "right");
  ["УПРАВЛЕНИЯ", "ЗВУК И ВИДЕО"].forEach((name, i) => {
    const x = 56 + i * 590;
    simpleBtn(x, 96, 578, name, () => selectTab(i), i === tab);
    if (i === tab) rect(x + 15, 140, 548, 3, amber);
  });
  if (tab) {
    sliders.forEach(slider);
    musicSwitch();
    preview(paused);
    label("↑ ↓  ВЫБОР      ← →  ИЗМЕНИТЬ", 640, 664, 17, milk, "center");
  } else controlsTable();
  simpleBtn(56, 642, 316, keyName("ESC", "B") + "  НАЗАД", back);
  simpleBtn(908, 642, 316, "F10  ВО ВЕСЬ ЭКРАН", fullscreen);
}
