import { cover } from "../../engine/assets/images.js";
import { g } from "../../engine/rendering/canvas.js";
import { amber, ink, milk, path, rect, white } from "../../engine/rendering/draw.js";
import { label } from "../../engine/rendering/font.js";
import { clamp } from "../../shared/math.js";
import { deviceState } from "../../features/player/device.js";
import { menuState } from "../menu.js";
import { inscription, relief, seal } from "./frames.js";
import { opts } from "../navigation.js";

function hot(x, y, w, h, f, index) {
  menuState.clicks.push({ x, y, w, h, f, index });
}
function stripes(x, y, n, color) {
  for (let j = 0; j < n; j++) {
    let a = x + j * 12;
    path([a, y, a + 6, y, a, y + 13, a - 6, y + 13], color);
  }
}
function logo(x, y) {
  seal(x + 30, y + 10, 22, amber);
}
function backdrop(s = 0.8) {
  rect(0, 0, 1280, 720, ink);
  if (cover.naturalWidth) {
    g.drawImage(cover, 0, 0, 1280, 720);
    rect(0, 0, 1280, 720, "#19172242");
  }
  rect(0, 0, 1280, 720, "rgba(3,8,11," + s + ")");
}
function actionButton(x, y, w, h, name, f, on, index, icon = false) {
  relief(x, y, w, h, on ? "lit" : "button");
  if (on)
    path([x + 21, y + h / 2 - 7, x + 29, y + h / 2, x + 21, y + h / 2 + 7, x + 16, y + h / 2], amber);
  inscription(name, x + 42, y + h / 2 + 1, icon ? 19 : 18, on ? "#eacf9b" : milk);
  hot(x, y, w, h, f, index);
}
function options(x, y, w = 395, h = 51) {
  const rows = opts();
  relief(x - 48, y - 23, w + 96, rows.length * (h + 9) + 37, "rack");
  rows.forEach(([name, f], i) =>
    actionButton(x, y + i * (h + 9), w, h, name, f, i === menuState.selection, i, true),
  );
}

function screenHeading(title, sub) {
  logo(56, 45);
  label(sub, 132, 56, 18, amber);
  inscription(title, 52, 113, 40, white);
  rect(55, 150, 1170, 2, "#756b5c");
  stripes(1175, 112, 5, amber);
}
function simpleBtn(x, y, w, s, f, on = false) {
  let hover =
    !deviceState.usingPad &&
    deviceState.mouseX >= x &&
    deviceState.mouseX <= x + w &&
    deviceState.mouseY >= y &&
    deviceState.mouseY <= y + 45;
  relief(x, y, w, 45, on || hover ? "lit" : "button");
  label(s, x + w * 0.5, y + 24, 17, on ? "#eacf9b" : milk, "center");
  hot(x, y, w, 45, f);
}

function bar(x, y, w, h, value, c, n = 1) {
  rect(x, y, w, h, "#414347");
  rect(x, y, w * clamp(value, 0, 1), h, c);
  for (let i = 1; i < n; i++) rect(x + (i * w) / n, y, 2, h, ink);
}
// The static floor plan is rasterized once per stratum. Only icons and heading change.

const keyName = (kb, xbox) => (deviceState.usingPad ? xbox : kb);

export { actionButton, backdrop, bar, hot, keyName, logo, options, screenHeading, simpleBtn };
