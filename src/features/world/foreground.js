import { cameraTilt, shotOffset } from "../movement/aim.js";
import { guns } from "../../generation/artwork/weapons.js";
import { H, W, v, view } from "../../generation/artwork/world.js";
import { gunCol } from "../../content/weapons/weapons.js";
import { g } from "../../engine/rendering/canvas.js";
import { milk, path, rect } from "../../engine/rendering/draw.js";
import { cell } from "./grid.js";
import { PI, abs, cos, round, sin } from "../../shared/math.js";
import { bagState } from "../inventory/bag.js";
import { playState } from "../player/play.js";
import { sceneState } from "./scene.js";
import { worldState } from "./world.js";

export function foreground(F,down){
  const { roll, scale } = cameraTilt(playState.lean, W / H);
  const offset = F * Math.tan(shotOffset(playState.lean));
  let x = round(W / 2 + offset + sin(playState.walk) * playState.moving * 6 + bagState.bias * 10),
    y = round(
      H -
        111 +
        down * 96 +
        (!worldState.zone[cell(playState.player)] ? 67 : 0) +
        abs(sin(playState.walk)) * playState.moving * 5 -
        sceneState.kick * 8 +
        (playState.sprint ? 13 : 0) +
        sin(playState.time * 2) * 1.4,
    ),
    zoom = playState.brace ? 1.11 : 1;
  if (sceneState.flash > 0) {
    let yy = y + 6,
      r = 30 + Math.random() * 17;
    for (let j = 0; j < 3; j++) {
      let pts = [];
      for (let k = 0; k < 28; k++) {
        let a = (k * PI) / 14,
          h = r * (1 - 0.27 * j) * (k % 2 ? 0.42 : 0.7 + Math.random() * 0.6);
        pts.push(round(x + cos(a) * h), round(yy + sin(a) * h));
      }
      path(pts, [gunCol[playState.player.gun], milk, "#ffffd4"][j], v);
    }
  }
  if (playState.player.gun === 3) {
    x -= round(22 * sin(sceneState.kick * PI));
    y -= round(18 * sin(sceneState.kick * PI));
  }
  if (playState.player.gun === 2 && sceneState.flash > 0) path([x, y + 8, W / 2 + offset, H / 2], gunCol[2], v, 3);
  if (playState.player.gun < 4)
    v.drawImage(
      guns[playState.player.gun === 3 ? 3 + Math.min(5, Math.floor(sceneState.kick * 6)) : playState.player.gun],
      round(x - (guns[playState.player.gun].width / 2) * zoom),
      y,
      round(guns[playState.player.gun].width * zoom),
      round(128 * zoom),
    );
  if (sceneState.hitFX > 0) rect(0, 0, W, H, "rgba(243,28,4," + sceneState.hitFX * 0.58 + ")", v);

  g.save();
  g.imageSmoothingEnabled = false;
  g.translate(640, 360);
  g.rotate(roll + down * 0.35 * playState.fallSide);
  g.scale(scale, scale);
  if (down > 0) g.scale(1.005 + 0.64 * down, 1.005 + 0.64 * down);
  g.drawImage(view, -640, -360, 1280, 720);
  g.restore();

  sceneState.crossX = 640 + round(offset * 2.5 * scale * cos(roll));
  sceneState.crossY = 360 + round(offset * 2.5 * scale * sin(roll));
}
