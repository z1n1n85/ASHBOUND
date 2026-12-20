import { themes } from "../art/world.js";
import { floors, tiles, zoneCol, zones } from "../data/zones.js";
import { canvas, g } from "../engine/canvas.js";
import { mapProjection } from "../engine/compass.js";
import { amber, box, grey, ice, ink, milk, path, rect, white } from "../engine/draw.js";
import { label } from "../engine/font.js";
import { N } from "../engine/grid.js";
import { PI, atan2, floor, round } from "../engine/math.js";
import { closeMap } from "../game/transfer.js";
import { bagState } from "../state/bag.js";
import { menuState } from "../state/menu.js";
import { playState } from "../state/play.js";
import { sceneState } from "../state/scene.js";
import { worldState } from "../state/world.js";
import { inscription, relief } from "./frames.js";
import { backdrop, hot, keyName, simpleBtn } from "./widgets.js";

const signs = [
  ["00011000", "00111100", "01100110", "11000011", "11011011", "01100110", "00111100", "00011000"],
  ["00011000", "01011010", "11011011", "11011011", "01111110", "00011000", "00011000", "00011000"],
  ["00111100", "01100110", "11000011", "11000011", "01100110", "00111100", "00011000", "00111100"],
  ["00011000", "00011000", "11111111", "01111110", "00100100", "01100110", "11000011", "10000001"],
  ["11111111", "11000011", "01100110", "00111100", "00111100", "01100110", "11000011", "11111111"],
];
function sealOf(s, x, y, size = 2) {
  let d = size * 4 + 6;
  x = round(x);
  y = round(y);
  rect(x - d - 2, y - d - 2, 2 * d + 4, 2 * d + 4, ink);
  box(x - d, y - d, 2 * d, 2 * d, amber, 2);
  for (let [j, row] of signs[s.mapId - 1].entries())
    for (let i = 0; i < 8; i++)
      if (row[i] === "1") rect(x + (i - 4) * size, y + (j - 4) * size, size, size, white);
}
function floorImage(L) {
  let scale = 11,
    a = canvas(N * scale),
    c = a.getContext("2d");
  for (let i = 0; i < L.walls.length; i++)
    if (!L.walls[i]) {
      let u = (i % N) * scale,
        v = floor(i / N) * scale;
      rect(u, v, scale, scale, tiles[L.zone[i]], c);
      if (L.arch.trail[i] && !L.arch.room[i]) rect(u + 4, v + 4, 3, 3, "#aa967c", c);
      if (L.arch.deck[i]) rect(u + 1, v + 2, 9, 7, "#637287", c);
      if (L.arch.ramp[i]) {
        let h = L.arch.ramp[i];
        c.save();
        c.translate(u + 5, v + 5);
        c.rotate(atan2(h.vy, h.vx) - PI / 2);
        path([-4, 3, 0, -3, 4, 3], ice, c, 2);
        c.restore();
      }
      if (L.arch.shutter[i]) rect(u + 1, v + 1, 9, 9, white, c);
      if (L.wind[i]) path([u, v + scale, u + scale, v], "#e1e2ff55", c, 2);
    }
  return a;
}
function mapView(x, y, cellSize, small) {
  let z = small ? worldState.level : menuState.mapLevel,
    L = worldState.layers[z],
    w = small ? 198 : 627;
  const { rotation, c, s, scale } = mapProjection(
    sceneState.mapHeading ?? playState.player.angle,
    cellSize,
    small,
  );
  const midX = x + w / 2,
    midY = y + w / 2;
  const ox = small ? playState.player.x : N / 2,
    oy = small ? playState.player.y : N / 2;
  const screenX = (o) => midX + ((o.x - ox) * c - (o.y - oy) * s) * scale;
  const screenY = (o) => midY + ((o.x - ox) * s + (o.y - oy) * c) * scale;
  g.save();
  g.imageSmoothingEnabled = false;
  g.beginPath();
  g.rect(x, y, w, w);
  g.clip();
  rect(x, y, w, w, ink);
  g.save();
  g.translate(midX, midY);
  g.rotate(rotation);
  g.drawImage((L.plan ??= floorImage(L)), -ox * scale, -oy * scale, N * scale, N * scale);
  g.restore();
  // Only marker positions rotate. Seals, letters and the courier stay upright.
  const cable = L.arch.cables;
  if (cable.length && !small) {
    g.save();
    g.strokeStyle = ice;
    g.lineWidth = 2;
    g.setLineDash([6, 7]);
    g.beginPath();
    g.moveTo(screenX(cable[0]), screenY(cable[0]));
    g.lineTo(screenX(cable[1]), screenY(cable[1]));
    g.stroke();
    g.restore();
  }
  for (const o of cable) {
    const u = screenX(o),
      v = screenY(o);
    rect(u - 10, v - 10, 20, 20, ink);
    label("Т", u, v, 17, ice, "center");
  }
  for (let o of L.arch.sites) {
    if (o === worldState.gear && worldState.hasGear) continue;
    let X = screenX(o),
      Y = screenY(o);
    if (X < x - 20 || Y < y - 20 || X > x + w + 20 || Y > y + w + 20) continue;
    if (o.kind === "terminal") {
      sealOf(o, X, Y, small ? 2 : 3);
      continue;
    }
    rect(X - 12, Y - 12, 24, 24, ink);
    rect(X - 10, Y - 10, 20, 20, milk);
    label(o === worldState.gear ? "К" : o === worldState.cliff ? "С" : "Л", X, Y + 1, 17, ink, "center");
  }
  for (const o of L.objects)
    if (o.kind === "cache") {
      const X = screenX(o),
        Y = screenY(o);
      rect(X - 12, Y - 12, 24, 24, ink);
      box(X - 12, Y - 12, 24, 24, amber, 2);
      label("×", X, Y, 22, amber, "center");
    }
  if (z === worldState.level) {
    g.translate(screenX(playState.player), screenY(playState.player));
    path([0, -14, -11, 11, 0, 7, 11, 11], ink);
    path([0, -10, -8, 8, 0, 5, 8, 8], ice);
  }
  g.restore();
  box(x - 1, y - 1, w + 2, w + 2, "#80664d", 2);
}

function mapScreen() {
  backdrop(0.94);
  relief(20, 24, 683, 672, "vault");
  relief(689, 13, 567, 687, "vault");
  rect(42, 4, 635, 28, ink);
  rect(42, 685, 635, 30, ink);
  let L = worldState.layers[menuState.mapLevel];
  label(themes[menuState.mapLevel].name.toUpperCase(), 49, 18, 16, milk);

  mapView(48, 46, 627 / N, false);
  label("Точки — обход. Т — трос с комплектом. Стрелки — пандус.", 48, 699, 16, grey);
  inscription("КАРТА ВЫСОТ", 722, 53, 31, white);
  label(keyName("↑ ↓", "КРЕСТОВИНА ↑ ↓"), 1222, 53, 17, ice, "right");
  for (let i = 0; i < 3; i++) {
    let z = 2 - i,
      y = 93 + i * 41;
    relief(723, y, 500, 37, z === menuState.mapLevel ? "chosen" : "slot");
    label(floors[z], 740, y + 19, 18, z === menuState.mapLevel ? "#eacf9b" : grey);
    label(z === worldState.level ? "ВЫ ЗДЕСЬ" : "", 1206, y + 19, 15, milk, "right");
    hot(723, y, 500, 37, () => {
      menuState.mapLevel = z;
    });
  }
  label("АДРЕСА ГРУЗА", 730, 244, 18, amber);
  let targets = worldState.stops
    .filter((s, j) => bagState.items.some((i) => i.to === j))
    .sort((a, b) => a.mapId - b.mapId);
  if (!targets.length) label("Заказ можно взять у терминала станции.", 730, 282, 17, milk);
  targets.forEach((s, j) => {
    const x = 745 + (j % 2) * 249,
      y = 276 + Math.floor(j / 2) * 34;
    sealOf(s, x, y);
    label(s.name, x + 24, y, 16, milk);
    label(["−1", "0", "+1"][s.level], x + 206, y, 16, ice, "right");
  });
  label("СТАНЦИИ СЛОЯ", 730, 372, 16, amber);
  L.arch.sites
    .filter((o) => o.kind === "terminal")
    .sort((a, b) => a.mapId - b.mapId)
    .forEach((o, j) => {
      let x = 745 + (j % 2) * 249,
        y = 407 + floor(j / 2) * 37;
      sealOf(o, x, y);
      label(o.name, x + 26, y, 17, milk);
    });
  label(
    "К  Альпкомплект   " + (worldState.hasGear ? "ВЗЯТ" : "НА ЗАСТАВЕ"),
    728,
    478,
    16,
    worldState.hasGear ? ice : milk,
  );
  label("С  Скала    Л  Лифт    ///  Ветер", 728, 506, 16, milk);
  for (let j = 0; j < 4; j++) {
    let x = 730 + (j % 2) * 249,
      y = 533 + floor(j / 2) * 33;
    rect(x, y, 19, 19, tiles[j]);
    label(zones[j], x + 30, y + 11, 16, zoneCol[j]);
  }
  const lost = worldState.layers.flatMap((layer, z) =>
    layer.objects.filter((q) => q.kind === "cache").map((q) => ["−1", "0", "+1"][z] + " " + q.name),
  );
  if (lost.length)
    label("×  УТРАЧЕНО   " + lost.join("   /   "), 730, 604, 15, amber, "left", "", g, 485);
  simpleBtn(723, 622, 500, keyName("M / ESC", "VIEW / B") + "  ВЕРНУТЬСЯ", closeMap, true);
}

export { mapScreen, mapView, sealOf };
