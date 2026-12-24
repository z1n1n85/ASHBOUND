import { sealOf } from "../../generation/artwork/seals.js";
import { themes } from "../../generation/artwork/world.js";
import { floors, tiles } from "../../content/biomes/zones.js";
import { canvas, g } from "../../engine/rendering/canvas.js";
import { mapProjection } from "../../shared/compass.js";
import { amber, box, grey, ice, ink, milk, path, rect, white } from "../../engine/rendering/draw.js";
import { label } from "../../engine/rendering/font.js";
import { N } from "../../features/world/grid.js";
import { PI, atan2, floor } from "../../shared/math.js";
import { togglePin } from "../../features/navigation/pins.js";
import { closeMap } from "../../features/inventory/transfer.js";
import { bagState } from "../../features/inventory/bag.js";
import { deviceState } from "../../features/player/device.js";
import { menuState } from "../menu.js";
import { playState } from "../../features/player/play.js";
import { sceneState } from "../../features/world/scene.js";
import { worldState } from "../../features/world/world.js";
import { inscription, relief } from "../components/frames.js";
import { backdrop, hot, keyName, simpleBtn } from "../components/widgets.js";

function floorImage(L) {
  let scale = 11,
    a = canvas(N * scale),
    c = a.getContext("2d");
  for (let i = 0; i < L.walls.length; i++)
    if (!L.walls[i]) {
      let u = (i % N) * scale,
        v = floor(i / N) * scale;
      rect(u, v, scale, scale, tiles[L.zone[i]], c);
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
      if (L.wind[i] || L.arch.exposed[i]) path([u, v + scale, u + scale, v], "#e1e2ff55", c, 2);
    }
  return a;
}
function mapView(x, y, cellSize) {
  let z = menuState.mapLevel,
    L = worldState.layers[z],
    w = 627;
  const { rotation, c, s, scale } = mapProjection(
    sceneState.mapHeading ?? playState.player.angle,
    cellSize,
    false,
  );
  const midX = x + w / 2,
    midY = y + w / 2;
  const ox = N / 2,
    oy = N / 2;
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
  for (let o of L.arch.sites) {
    let X = screenX(o),
      Y = screenY(o);
    if (X < x - 20 || Y < y - 20 || X > x + w + 20 || Y > y + w + 20) continue;
    if (o.kind === "terminal") {
      sealOf(o, X, Y, 3);
      continue;
    }
    rect(X - 12, Y - 12, 24, 24, ink);
    rect(X - 10, Y - 10, 20, 20, milk);
    label(o === worldState.cliff ? "С" : "Л", X, Y + 1, 17, ink, "center");
  }
  for (const o of L.objects)
    if (o.kind === "cache") {
      const X = screenX(o),
        Y = screenY(o);
      rect(X - 12, Y - 12, 24, 24, ink);
      box(X - 12, Y - 12, 24, 24, amber, 2);
      label("×", X, Y, 22, amber, "center");
    }
  for(const pin of playState.run.pins)if(pin.level===z){
    const u=screenX(pin),t=screenY(pin);
    path([u,t,u-10,t-10,u-10,t-26,u+10,t-26,u+10,t-10],ice);
    label(pin.id,u,t-17,16,ink,"center");
  }
  hot(x,y,w,w,()=>{
    menuState.cursorX=deviceState.mouseX-menuState.slideX;
    menuState.cursorY=deviceState.mouseY-menuState.slideY;
    togglePin();
  });
  box(menuState.cursorX-7,menuState.cursorY-7,14,14,ice,2);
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
  let L = worldState.layers[menuState.mapLevel];
  label(themes[menuState.mapLevel].name.toUpperCase(), 49, 18, 16, milk);

  mapView(48, 46, 627 / N);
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
  if (!targets.length) label(worldState.stops.some(s => s.returns?.length) ? "ОБР. — заберите обратный груз." : "Заказ можно взять у терминала станции.", 730, 282, 17, milk);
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
      label(o.name, x + 26, y, 16, milk);
    });
  label("С  Скала    Л  Лифт", 728, 510, 16, milk);
  label(keyName("WASD / ЛКМ", "LS / A") + "   МАЯКИ  " + playState.run.pins.length + "/3   ПОВТОР — СНЯТЬ",728,575,16,ice);
  const lost = worldState.layers.flatMap((layer, z) =>
    layer.objects.filter((q) => q.kind === "cache").map((q) => ["−1", "0", "+1"][z] + " " + q.name),
  );
  if (lost.length)
    label("×  УТРАЧЕНО   " + lost.join("   /   "), 730, 604, 15, amber, "left", "", g, 485);
  simpleBtn(723, 622, 500, keyName("M / ESC", "X / B") + "  ВЕРНУТЬСЯ", closeMap, true);
}

export { mapScreen, sealOf };
