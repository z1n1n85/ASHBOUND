import { togglePack } from "../inventory/drop.js";
import { recover } from "../exploration/remains.js";
import { beginPlacement } from "../trading/trade.js";
import { ri } from "../../shared/random.js";
import { supply } from "../combat/weapons.js";
import { floors } from "../../content/biomes/zones.js";
import { chime, rumble, sound } from "../audio/audio.js";
import { cell } from "../world/grid.js";
import { PI, atan2, dist, min } from "../../shared/math.js";
import { clear } from "../world/visibility.js";
import { message, play } from "../../core/session.js";
import { atWarden, shopOpen } from "../trading/trade.js";
import { openTerminal } from "../inventory/transfer.js";
import { takeLoot } from "../combat/weapons.js";
import { deviceState } from "../player/device.js";
import { menuState } from "../../ui/menu.js";
import { playState } from "../player/play.js";
import { sceneState } from "../world/scene.js";
import { worldState } from "../world/world.js";
import { menu } from "../../ui/navigation.js";

function facingExit(o) {
  let door = worldState.arch.rooms.find((b) => dist(b, o) < 1)?.doors[0];
  return door ? atan2(door.y - o.y, door.x - o.x) : PI;
}

function nearSite() {
  return worldState.objects
    .filter(
      (o) =>
        (["heart", "relic", "cache", "backpack"].includes(o.kind) ||
          (o.kind === "monument" && !o.used)) &&
        Math.abs((o.z || 0) - (playState.player.z || 0)) < 0.55 &&
        dist(o, playState.player) < 1.72 &&
        clear(playState.player, o),
    )
    .sort((a, b) => dist(playState.player, a) - dist(playState.player, b))[0];
}
function portalName(o) {
  if (o.kind === "backpack") return "НАДЕТЬ РЮКЗАК";
  if (o.kind === "cache") return "ВЕРНУТЬ   /   " + o.name.toUpperCase();
  if (o.kind === "heart" || o.kind === "relic") return o.item.name.toUpperCase() + "   /   " + o.item.effect.toUpperCase();
  if (o.kind === "monument") return ["КОСНУТЬСЯ ИЗВАЯНИЯ", "ИСПИТЬ ИЗ ЧАШИ", "ОБЫСКАТЬ ОСТОВ"][o.id];

  return "";
}
function visit() {
  if (playState.fall > 0) return;
  if (openTerminal()) return;
  let o = nearSite();
  if (!o) {
    if (atWarden()) shopOpen();
    else takeLoot();
    return;
  }
  if (o.kind === "backpack") return togglePack();
  if (o.kind === "cache") return recover(o);
  if (o.kind === "heart" || o.kind === "relic") return beginPlacement({ ...o.item }, 0, 0, o);
  if (o.kind === "monument") {
    if (o.id === 1 && playState.player.hp >= 100) return message("ЧАША ЖДЁТ РАНЕНОГО");
    o.used = true;
    if (o.id === 0) {
      message("НА КЛИНКЕ ВАШЕ ИМЯ. ПОД НИМ ЕЩЁ ОДНО.", 3.8);
      sound(72, 2, "triangle", 0.13, 110);
    }
    if (o.id === 1) {
      const hp = min(25, 100 - playState.player.hp);
      playState.player.hp += hp;
      message("ЖИВАЯ ВОДА   +" + Math.ceil(hp) + " ОЗ");
      chime();
    }
    if (o.id === 2) {
      const drop = ri(3);
      supply({ x: (o.x + playState.player.x) / 2, y: (o.y + playState.player.y) / 2 }, drop);
      message("В ОСТОВЕ   /   " + ["ПАТРОНЫ", "АПТЕЧКА", "БРОНЯ"][drop]);
      sound(91, 0.4);
    }
    return;
  }

}
export { facingExit, nearSite, portalName, visit };
