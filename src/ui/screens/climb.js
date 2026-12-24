import { steel } from "../../generation/artwork/drawing.js";
import { climber, rock } from "../../generation/artwork/travel.js";
import { g } from "../../engine/rendering/canvas.js";
import { amber, gold, grad, ice, ink, milk, path, rect, red, white } from "../../engine/rendering/draw.js";
import { label } from "../../engine/rendering/font.js";
import { PI, abs, clamp, cos, min, round, sin } from "../../shared/math.js";
import { renderWorld } from "../../features/world/render.js";
import { climbGoal, climbPos, climbTap, windowSize } from "../../features/movement/climbing.js";
import { play } from "../../core/session.js";
import { menuState } from "../menu.js";
import { holo } from "../components/hologram.js";
import { playState } from "../../features/player/play.js";
import { transitState } from "../../features/movement/transit.js";
import { trim } from "../components/frames.js";
import { bar, keyName, simpleBtn } from "../components/widgets.js";

function climbScreen() {
  let ride = menuState.mode === "transit";
  if (ride && min(transitState.transitTo, transitState.transitFrom) === 0) {
    renderWorld();
    let d = transitState.transitTo === 0 ? -1 : 1,
      h = round(36 * (d === 1 ? 1 - transitState.transit : transitState.transit));
    rect(564, 58, 152, 57, ink);
    trim(564, 58, 152, 57, gold);
    label((d > 0 ? "↑  " : "↓  ") + (h ? "−" + h : 0) + " м", 640, 87, 25, ice, "center");
    bar(564, 123, 152, 5, transitState.transit, gold, 9);
    return;
  }
  let u = ride
      ? transitState.transitTo === 2
        ? 4 + transitState.transit
        : 5 * (1 - transitState.transit)
      : transitState.climb -
        (transitState.climb && !transitState.misses
          ? clamp((transitState.climbLock - transitState.climbTime) / 0.26, 0, 1)
          : 0),
    d = u / 5;
  g.imageSmoothingEnabled = false;
  g.drawImage(rock, 0, -1140 + round(d * 1000), 1280, 2628);
  g.fillStyle = grad(g, 0, 720, ["#06092333", "#0b101411", "#050812ed"]);
  g.fillRect(0, 0, 1280, 720);
  let x = 635 - 78 * cos(u * PI),
    y = 405 - 13 * abs(sin(u * PI));
  for (let X of [483, 788]) {
    rect(X, 0, 11, 720, ink);
    rect(X + 2, 0, 6, 720, "#c58336");
    rect(X + 4, 0, 2, 720, gold);
  }
  for (let i = -7; i <= 2; i++) {
    let xx = 467 + 156 * (i & 1),
      yy = 405 + round(i * 200 + d * 1000);
    rect(xx, yy, 183, 21, ink);
    rect(xx + 5, yy, 173, 12, "#664e36");
    rect(xx, yy, 183, 5, i === -transitState.climb - 1 ? amber : gold);
    for (let j of [10, 156]) rect(xx + j, yy + 4, 12, 11, steel);
  }
  path([u % 2 < 1 ? 487 : 792, 256, x + 15, y - 67], gold, g, 5);
  g.drawImage(climber, round(x - 106), round(y - 263), 212, 268);
  g.imageSmoothingEnabled = true;
  rect(38, 40, 232, 49, "#0b0e20e8");
  label("СКАЛА   +" + round(d * 48) + " м", 154, 65, 22, milk, "center");
  if (ride) return;
  rect(1010, 40, 222, 49, ink);
  label(
    "ЗДОРОВЬЕ  " + Math.ceil(playState.player.hp),
    1121,
    66,
    19,
    playState.player.hp < 35 ? red : milk,
    "center",
  );
  let w = 602,
    X = 339;
  rect(X - 36, 499, w + 72, 177, "#090b1aeb");
  trim(X - 36, 499, w + 72, 177, "#889066");
  if (menuState.alertTime > 0) holo(menuState.alert, 640, 531, 630, 32, 19, gold);
  else label("НАЖМИТЕ " + keyName("ПРОБЕЛ", "A") + " В ЗЕЛЁНОЙ ЗОНЕ", 640, 531, 19, milk, "center");
  rect(X, 558, w, 31, "#343650");
  rect(X + w * (climbGoal() - windowSize()), 558, w * windowSize() * 2, 31, "#92ae8a");
  rect(X + w * climbPos() - 5, 551, 10, 45, white);
  simpleBtn(
    X,
    607,
    398,
    keyName("ПРОБЕЛ", "A") + "  ЗАЦЕПИТЬСЯ   " + transitState.climb + "/5",
    climbTap,
    true,
  );
  simpleBtn(X + 410, 607, 192, keyName("ESC", "B") + "  НАЗАД", play);
}

export { climbScreen };
