import { togglePack } from "../inventory/drop.js";
import { recover } from "../exploration/remains.js";
import { beginPlacement, atWarden, shopOpen } from "../trading/trade.js";
import { ri } from "../../shared/random.js";
import { supply, takeLoot } from "../combat/weapons.js";
import { chime, sound } from "../audio/audio.js";
import { PI, atan2, dist, min } from "../../shared/math.js";
import { clear } from "../world/visibility.js";
import { message } from "../../core/transitions.js";
import { openTerminal } from "../inventory/transfer.js";
import { playState } from "../player/play.js";
import { worldState } from "../world/world.js";
import { monuments } from "../../content/props/monuments.js";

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
  if (o.kind === "heart" || o.kind === "relic")
    return o.item.name.toUpperCase() + "   /   " + o.item.effect.toUpperCase();
  if (o.kind === "monument") return monuments.get(o.contentId).prompt;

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
    if (o.contentId === "fountain" && playState.player.hp >= 100) return message("ЧАША ЖДЁТ РАНЕНОГО");
    o.used = true;
    if (o.contentId === "statue") {
      message("НА КЛИНКЕ ВАШЕ ИМЯ. ПОД НИМ ЕЩЁ ОДНО.", 3.8);
      sound(72, 2, "triangle", 0.13, 110);
    }
    if (o.contentId === "fountain") {
      const hp = min(monuments.get("fountain").healing, 100 - playState.player.hp);
      playState.player.hp += hp;
      message("ЖИВАЯ ВОДА   +" + Math.ceil(hp) + " ОЗ");
      chime();
    }
    if (o.contentId === "wreck") {
      const drop = ri(3);
      supply({ x: (o.x + playState.player.x) / 2, y: (o.y + playState.player.y) / 2 }, drop);
      message("В ОСТОВЕ   /   " + ["ПАТРОНЫ", "АПТЕЧКА", "БРОНЯ"][drop]);
      sound(91, 0.4);
    }
    return;
  }
}
export { facingExit, nearSite, portalName, visit };
