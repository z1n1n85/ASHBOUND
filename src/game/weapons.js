import { legacy } from "./sovereigns.js";
import { valid } from "./inventory.js";
import { weigh } from "./transfer.js";
import { lootArt } from "../art/objects.js";
import { cartridges } from "../art/weapons.js";
import { bounty } from "../data/enemies.js";
import { ammoCaps, ammoPack, gunCol, weapons } from "../data/weapons.js";
import { hiss, rumble, scoreMusic, sound } from "../engine/audio.js";
import { ice } from "../engine/draw.js";
import { cell } from "../engine/grid.js";
import { abs, atan2, dist, hypot, max, min, wrap } from "../engine/math.js";
import { rand, ri } from "../engine/random.js";
import { clear } from "../engine/visibility.js";
import { burst } from "./combat.js";
import { message } from "./run.js";
import { ammoItem, beginPlacement, equipment, weaponItem } from "./trade.js";
import { bagState } from "../state/bag.js";
import { playState } from "../state/play.js";
import { sceneState } from "../state/scene.js";
import { soundState } from "../state/sound.js";
import { worldState } from "../state/world.js";
import { keyName } from "../ui/widgets.js";

function nearbyLoot() {
  let near = null,
    score = Infinity;
  for (let o of worldState.objects)
    if (o.kind === "loot" && abs((playState.player.z || 0) - (o.z || 0)) < 0.5) {
      let d = dist(playState.player, o);
      if (d > 1.45) continue;
      let full =
        o.id === 0
          ? playState.player.ammo[o.ammo] >= ammoCaps[o.ammo]
          : o.id === 1
            ? playState.player.hp >= 100
            : playState.player.armor >= 75;
      let cost = d + (full ? 2 : 0);
      if (cost < score && clear(playState.player, o)) {
        near = o;
        score = cost;
      }
    }
  return near;
}
function inCombat() {
  return worldState.zone[cell(playState.player)] && playState.gameTime < playState.run.combatEnd;
}
export function collectAmmo() {
  if (!inCombat() || playState.gameTime < playState.run.nextPickup) return;
  playState.run.nextPickup = playState.gameTime + 0.14;
  for (let j = worldState.objects.length - 1; j >= 0; j--) {
    const o = worldState.objects[j],
      p = playState.player;
    if (
      o.kind === "loot" &&
      o.id === 0 &&
      p.ammo[o.ammo] < ammoCaps[o.ammo] &&
      abs((p.z || 0) - (o.z || 0)) < 0.5 &&
      dist(p, o) < 1.15 &&
      clear(p, o)
    )
      takeLoot(o);
  }
}
function takeLoot(o = nearbyLoot()) {
  if (!o) return;
  if (o.id === 0) {
    let i = o.ammo ?? 0;
    if (playState.player.ammo[i] >= ammoCaps[i]) return message("БОЕЗАПАС ПОЛОН");
    let n = min(ammoCaps[i] - playState.player.ammo[i], ammoPack[i]);
    if (!ammoItem(i)) {
      const q = equipment(5 + i);
      if (!inCombat()) return beginPlacement(q, 0, n, o);
      q.right = false;
      let best = Infinity,
        spot;
      for (let y = 4; y >= 0; y--)
        for (let x = 0; x < 7; x++) {
          const score = abs(x - 3 + bagState.bias * bagState.bagMass * 3) + (4 - y) * 0.25;
          if (score < best && valid(q, { ...q, x, y })) {
            best = score;
            spot = { x, y };
          }
        }
      if (!spot || bagState.bagMass + q.kg > 48) return message("НЕТ МЕСТА ДЛЯ ПАТРОНОВ", 0.6);
      bagState.items.push(Object.assign(q, spot));
    }
    const wasEmpty = playState.player.ammo[i] === 0;
    playState.player.ammo[i] += n;
    if (wasEmpty) weigh();
    message(weapons[i] + " +" + n, 1.6);
  }
  if (o.id === 1) {
    if (playState.player.hp >= 100) return message("ЗДОРОВЬЕ ПОЛНОЕ");
    playState.player.hp = min(100, playState.player.hp + 36);
    message("АПТЕЧКА   +36", 1.3);
  }
  if (o.id === 2) {
    if (playState.player.armor >= 75) return message("БРОНЯ ЦЕЛА");
    playState.player.armor = min(75, playState.player.armor + 30);
    message("БРОНЯ   +30", 1.3);
  }
  worldState.objects.splice(worldState.objects.indexOf(o), 1);
  sound(660, 0.1, "sine", 0.12, 1080);
}
function swapGun(step = 1, index = (playState.player.gun + step + 5) % 5) {
  if (step === 0 && !weaponItem(index)) return message("НЕТ В РЮКЗАКЕ   /   " + weapons[index]);
  for (let j = 0; j < 5 && !weaponItem(index); j++) index = (index + step + 5) % 5;
  if (!weaponItem(index) || playState.player.gun === index) return;
  playState.player.gun = index;
  sceneState.kick = 0.68;
  playState.player.cd = 0.24;
  sound(166, 0.1, "square", 0.045, 67);
}
function requiredGun(e) {
  return e.id === 2 ? 0 : e.id === 3 ? 2 : -1;
}
function inSight() {
  let best = null;
  for (let e of worldState.enemies) {
    let d = e.depth;
    if (
      d >= 0.12 &&
      d <= 22 &&
      (!best || d < best.depth) &&
      abs(e.proj) < (e.boss || e.id === 3 ? 0.61 : 0.37) + d * 0.034 &&
      clear(playState.player, e)
    )
      best = e;
  }
  return best;
}
function fireWeapon() {
  if (playState.fall > 0 || playState.player.cd > 0 || playState.lockFire > 0) return;
  if (!worldState.zone[cell(playState.player)]) {
    message("ОРУЖИЕ ЗАБЛОКИРОВАНО", 0.55);
    playState.player.cd = 0.25;
    return;
  }
  if (playState.player.gun === 5) {
    message("НЕТ ОРУЖИЯ   /   ЗАБЕРИТЕ СЕРП НА ЗАСТАВЕ");
    playState.player.cd = 0.35;
    return;
  }
  let a = playState.player.gun,
    melee = a === 4;
  if (!melee && !playState.player.ammo[a]) {
    playState.player.cd = 0.32;
    message("ПУСТО   /   " + keyName("Q", "LB/RB") + "  СМЕНИТЬ ОРУЖИЕ", 1);
    sound(68, 0.07);
    return;
  }
  playState.run.combatEnd = playState.gameTime + 7;
  playState.player.cd = [0.68, 0.112, 0.82, 1.03, 0.43][a];
  if (!melee) {
    if (!bagState.perks.guns.has(a) || rand() >= 0.2) playState.player.ammo[a]--;
    playState.run.noiseUntil = playState.gameTime + 2.5;
    if (playState.player.ammo[a] === 0) weigh();
    if (soundState.audioCtx) {
      soundState.combatUntil = soundState.audioCtx.currentTime + 7;
      scoreMusic();
    }
  }
  sceneState.kick = 1;
  sceneState.shake = [0.11, 0.046, 0.09, 0.13, 0.06][a];
  sceneState.flash = melee ? 0 : a === 1 ? 0.06 : 0.12;
  sound(
    [84, 130, 720, 285, 123][a],
    a === 1 ? 0.09 : 0.27,
    a >= 2 ? "triangle" : "sawtooth",
    0.2,
    a === 2 ? 57 : 32,
  );
  hiss(a === 1 ? 0.09 : 0.25, a >= 2 ? 0.13 : 0.3);
  rumble(a === 1 ? 60 : 140, a === 1 ? 0.3 : 0.72);
  if (a === 0)
    setTimeout(() => {
      hiss(0.1, 0.09);
      sound(240, 0.08, "square", 0.035, 90);
    }, 375);
  let candidates = [];
  for (let e of worldState.enemies) {
    let dx = e.x - playState.player.x,
      dy = e.y - playState.player.y,
      d = hypot(dx, dy),
      diff = abs(wrap(atan2(dy, dx) - playState.player.angle));
    if (d < 5.5 && clear(playState.player, e)) e.active = 4;
    if (
      d < [10, 21, 32, 17, 1.85][a] &&
      diff < atan2(e.boss || e.id === 3 ? 0.61 : 0.37, d) + [0.048, 0.055, 0.032, 0.085, 0.73][a] &&
      clear(playState.player, e)
    )
      candidates.push({ e, d, diff });
  }
  candidates.sort((a, b) => a.diff + a.d * 0.013 - b.diff - b.d * 0.013);
  let hits = candidates.slice(0, [2, 1, 7, 1, 6][a]);
  if (a === 3 && hits.length) {
    let o = hits[0].e;
    burst(o, gunCol[3], 34);
    hits = worldState.enemies
      .filter((e) => dist(e, o) < 3.15 && clear(o, e))
      .map((e) => ({ e, d: dist(e, o), diff: 0 }));
  }
  let ricochet = false;
  for (let { e, d, diff } of hits) {
    let gun = requiredGun(e);
    if (gun >= 0 && gun !== a) {
      if (clear(playState.player, e)) {
        burst(e, ice, 7);
        if (!ricochet) {
          sound(1020, 0.11, "triangle", 0.092, 220);
          message("БРОНЯ   /   НУЖЕН " + weapons[gun], 0.82);
          ricochet = true;
        }
      }
      continue;
    }
    let damage = [max(27, 139 - d * 8 - diff * 60), 32, 212, 182 - d * 28, 76][a];
    e.hp -= damage * (bagState.perks.relics.has(2) ? 1.25 : 1);
    e.hurt = 0.16;
    e.active = 9;
    sceneState.killMark = 0.17;
    burst(e, gunCol[a]);
    if (e.hp <= 0) {
      playState.run.kills++;
      playState.run.coins += bounty[e.id];
      playState.run.lastCoin = bounty[e.id];
      playState.run.coinTime = playState.time + 1.4;
      sceneState.killMark = 0.28;
      if (melee) playState.player.hp = min(100, playState.player.hp + (bagState.perks.blood ? 14 : 6));
      if (e.boss) {
        legacy(e);
        message(e.boss.name + "   /   " + e.boss.relic.toUpperCase(), 3);
      } else if (e.id === 3 || rand() < 0.08) supply(e, e.id === 3 ? 2 : ri(4) ? 0 : 1);
      hiss(0.3, 0.08);
    }
  }
  worldState.enemies = worldState.layers[worldState.level].enemies = worldState.enemies.filter(
    (e) => e.hp > 0,
  );
}

function ammoType(o, i) {
  if (o.id === 0) {
    o.ammo = i % 4;
    o.art = cartridges[o.ammo];
    o.size = 0.46;
  }
  return o;
}
function supply(o, id) {
  worldState.objects.push(
    ammoType({ x: o.x, y: o.y, z: o.z || 0, art: lootArt[id], kind: "loot", size: 0.38, id }, ri(4)),
  );
}

export { ammoType, fireWeapon, inSight, nearbyLoot, requiredGun, supply, swapGun, takeLoot };
