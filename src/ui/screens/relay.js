import { dust } from "../../generation/artwork/drawing.js";
import { g } from "../../engine/rendering/canvas.js";
import { amber, gold, grey, ice, ink, milk, path, rect, white } from "../../engine/rendering/draw.js";
import { label } from "../../engine/rendering/font.js";
import { TAU, floor, min } from "../../shared/math.js";
import { relayTurn } from "../../generation/world/lift.js";
import { traceRelay } from "../../generation/world/relay.js";
import { play } from "../../core/session.js";
import { menuState } from "../menu.js";
import { playState } from "../../features/player/play.js";
import { inscription, relief, seal } from "../components/frames.js";
import { hot, keyName, simpleBtn } from "../components/widgets.js";

function relayScreen() {
  let { ports, powered } = playState.run.relay,
    { lit } = traceRelay(ports),
    step = 144,
    cy = 358,
    glow = ice;
  rect(0, 0, 1280, 720, ink);
  relief(17, 14, 1246, 690, "vault");
  rect(38, 34, 1204, 652, "#0a0b10ee");
  for (let sign of [-1, 1]) {
    let x = 640 + sign * 376,
      on = sign < 0 || powered,
      metal = on ? glow : "#604f44";
    for (let off of [-1, 1]) {
      let y = cy + off * 108;
      path(
        [
          x - 134 * sign,
          cy + off * 192,
          x,
          cy + off * 192,
          x + 110 * sign,
          y,
          x + 110 * sign,
          cy + off * 43,
          x + 140 * sign,
          cy + off * 43,
        ],
        "#342d2e",
        g,
        6,
      );
      path(
        [
          x - 134 * sign,
          cy + off * 184,
          x,
          cy + off * 184,
          x + 102 * sign,
          y,
          x + 102 * sign,
          cy + off * 34,
          x + 140 * sign,
          cy + off * 34,
        ],
        "#604f44",
        g,
        2,
      );
      path(
        [
          x + 142 * sign,
          cy + off * 43,
          x + 142 * sign,
          cy + off * 150,
          x + 58 * sign,
          cy + off * 216,
          x - 132 * sign,
          cy + off * 216,
        ],
        "#493e39",
        g,
        3,
      );
    }
    rect(min(x, 640 + sign * 213), cy - 15, 163, 30, "#493e39");
    rect(min(x, 640 + sign * 213), cy - 11, 163, 22, ink);
    rect(min(x, 640 + sign * 213), cy - 5, 163, 10, metal);
    g.save();
    g.translate(x, cy);
    for (let j = 0; j < 40; j++) {
      g.rotate(TAU / 40);
      rect(-3, 82, 6, j % 5 ? 7 : 13, j % 5 ? "#493e39" : amber);
    }
    for (let [r, c] of [
      [81, "#80664d"],
      [78, "#252227"],
      [72, "#604f44"],
      [70, ink],
    ]) {
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.fillStyle = c;
      g.fill();
    }
    seal(0, 0, 59, metal);
    g.restore();
    inscription(sign < 0 ? "ИСТОК" : "ЗАМОК", x, cy + 128, 20, on ? ice : grey, "center");
  }
  inscription("ПЕЧАТЬ ПОДЪЁМНИКА", 640, 65, 33, white, "center");
  label(
    powered
      ? "Печать снята. Кабина приходит в движение."
      : "Поворачивайте звенья, пока свет не дойдёт от истока до замка.",
    640,
    106,
    18,
    powered ? ice : milk,
    "center",
  );
  relief(404, 122, 472, 472, "vault");
  rect(422, 140, 436, 436, ink);
  for (let i = 0; i < 9; i++) {
    let x = 496 + (i % 3) * step,
      y = 214 + floor(i / 3) * step,
      mask = ports[i],
      active = i === menuState.selection && !powered;
    relief(x - 70, y - 70, 140, 140, active ? "chosen" : "slot");
    if (!mask) {
      seal(x, y, 31, "#493e39");
      for (let dx of [-1, 1])
        for (let dy of [-1, 1]) rect(x + dx * 49 - 2, y + dy * 49 - 2, 4, 4, "#604f44");
    } else {
      let col = lit[i] ? glow : "#8294a2";
      for (let [width, c] of [
        [34, ink],
        [26, lit[i] ? "#28414a" : "#364257"],
        [12, col],
        [4, lit[i] ? white : "#637287"],
      ]) {
        if (mask & 1) rect(x - width / 2, y - 72, width, 72 + width / 2, c);
        if (mask & 2) rect(x - width / 2, y - width / 2, 72 + width / 2, width, c);
        if (mask & 4) rect(x - width / 2, y - width / 2, width, 72 + width / 2, c);
        if (mask & 8) rect(x - 72, y - width / 2, 72 + width / 2, width, c);
      }
      for (let [r, c] of [
        [25, ink],
        [21, lit[i] ? white : dust],
        [17, lit[i] ? "#28414a" : "#252227"],
        [10, col],
      ])
        path([x - r, y, x, y - r, x + r, y, x, y + r], c);
      hot(x - 70, y - 70, 140, 140, () => relayTurn(i), i);
    }
    if (active)
      for (let dx of [-1, 1])
        for (let dy of [-1, 1]) {
          rect(x + dx * 60 - 3, y + dy * 51 - 12, 6, 25, gold);
          rect(x + dx * 51 - 12, y + dy * 60 - 3, 25, 6, gold);
        }
  }
  if (!powered) {
    label(keyName("СТРЕЛКИ", "КРЕСТОВИНА") + "   ВЫБОР", 326, 639, 18, milk, "center");
    simpleBtn(
      467,
      614,
      346,
      keyName("ПРОБЕЛ", "A") + "   ПОВЕРНУТЬ",
      () => relayTurn(menuState.selection),
      true,
    );
    simpleBtn(884, 614, 268, keyName("ESC", "B") + "   НАЗАД", play);
  } else inscription("ЦЕПЬ ЗАМКНУТА", 640, 640, 22, ice, "center");
}

export { relayScreen };
