import { rumble, sound } from "../audio/audio.js";
import { cell } from "../world/grid.js";
import { atan2, max, min } from "../../shared/math.js";
import { pick } from "../../shared/random.js";
import { evaluatePack } from "../inventory/pack.js";
import { bagState } from "../inventory/bag.js";
import { menuState } from "../../ui/menu.js";
import { playState } from "./play.js";
import { sceneState } from "../world/scene.js";
import { worldState } from "../world/world.js";
import { menu } from "../../core/transitions.js";

export function checkDeath() {
  if (playState.player.hp > 0) return false;
  playState.player.hp = 0;
  menu("dead");
  return true;
}
export function hurt(n, origin) {
  if (menuState.mode !== "play" || !worldState.zone[cell(playState.player)]) return;
  playState.run.combatEnd = playState.gameTime + 7;
  sceneState.hitDirs.push({
    angle: atan2(origin.y - playState.player.y, origin.x - playState.player.x),
    time: 1.28,
  });
  let a = min(playState.player.armor, n * 0.65);
  playState.player.armor -= a;
  playState.player.hp -= n - a;

  sceneState.hitFX = 0.48;
  sceneState.shake = 0.14;
  playState.player.stability = max(0, playState.player.stability - (playState.brace ? 3 : 12));
  damageCargo(playState.brace ? 1 : 3);
  sound(105, 0.23, "sawtooth", 0.15, 30);
  rumble(120, 0.55);
  checkDeath();
}
export function damageCargo(v, crash = v >= 6) {
  let carried = (bagState.dropped ? [] : bagState.items).filter((q) => !q.right && !q.equip && q.hp > 0);
  let affected = crash ? carried : [pick(carried)];
  for (let q of affected)
    if (q) {
      let loss = Math.ceil(v * (q.fragile ? 2 : 1) * (crash && bagState.perks.safe.has(q) ? 0.5 : 1));
      if (bagState.perks.relics.has(0)) loss = Math.ceil(loss * 0.5);
      const before = q.hp;
      q.hp = max(0, q.hp - loss);
      const notices = (playState.run.damageNotices ??= []);
      const old = notices.find((n) => n.item === q && n.until > playState.time);
      if (old) {
        old.loss += before - q.hp;
        old.until = playState.time + 3;
      } else notices.push({ item: q, loss: before - q.hp, until: playState.time + 3 });
    }
  bagState.perks = evaluatePack(bagState.dropped ? [] : bagState.items, playState.player.ammo);
}
