import { payment, credits } from "./payment.js";
import { stationArt } from "../art/metal.js";
import { heavens, worldArt } from "../art/world.js";
import { ammoCaps } from "../data/weapons.js";
import { chime } from "../engine/audio.js";
import { cell } from "../engine/grid.js";
import { max, min, round } from "../engine/math.js";
import { reseed } from "../engine/random.js";
import { order } from "./inventory.js";
import { makeLayers, setLevel } from "./layers.js";
import { saveBest } from "./profile.js";
import { makeRelay } from "./relay.js";
import { ammoItem, normalizeGun } from "./trade.js";
import { weigh } from "./transfer.js";
import { facingExit } from "./travel.js";
import { bagState } from "../state/bag.js";
import { deviceState } from "../state/device.js";
import { menuState } from "../state/menu.js";
import { playState } from "../state/play.js";
import { sceneState } from "../state/scene.js";
import { tradeState } from "../state/trade.js";
import { worldState } from "../state/world.js";
import { menu, release } from "../ui/navigation.js";

function start(seed = (Date.now() ^ (Math.random() * 2 ** 31)) >>> 0) {
  deviceState.unlockOnNext = false;
  playState.run = {
    seed,
    delivered: 0,
    quality: 0,
    kills: 0,
    deaths: 0,
    coins: 0,
    heard: [false, false, false],
    relay: makeRelay(seed),
  };
  playState.leg = 0;
  bagState.items = [];
  tradeState.purchase = null;
  reseed(seed);
  for (let z = 0; z < 3; z++) {
    worldArt(z);
    heavens[z] = sceneState.skyData;
  }
  stationArt();
  makeLayers();
  let o = worldState.stops[0];
  playState.player = {
    x: o.x,
    y: o.y,
    angle: 0,
    hp: 100,
    armor: 25,
    stamina: 100,
    stability: 100,
    ammo: [18, 0, 0, 0],
    gun: 0,
    cd: 0,
    inv: 0,
  };
  playState.player.angle = facingExit(playState.player);
  sceneState.kick =
    playState.aim =
    playState.walk =
    sceneState.flash =
    sceneState.hitFX =
    menuState.alertTime =
    sceneState.shake =
      0;
  playState.exhausted = false;
  order();
}
function message(s, time = 2) {
  menuState.alert = s;
  menuState.alertTime = time;
}
function play() {
  menuState.mode = "play";
  deviceState.keys.clear();
  worldState.windHere = worldState.wind[cell(playState.player)];
  playState.lockFire = 0.25;
  bagState.hand = null;
  menuState.selection = 0;
  menuState.alertTime = 0;
  if (bagState.loadout) {
    bagState.loadout = false;
    chime();
  }
}
function condition(a) {
  return a.reduce((n, q) => n + q.hp, 0) / (100 * a.length);
}
function finishDelivery() {
  bagState.dropping = false;
  play();
  let a = bagState.items.filter((i) => i.to === playState.leg + 1);
  const delta = payment(a, playState.run.coins);
  playState.run.coins += delta;
  playState.run.receipt = credits(delta) + "   /   БАЛАНС " + playState.run.coins + " КР";
  for (let q of a) {
    playState.run.delivered++;
    playState.run.quality += q.hp;
  }
  bagState.items = bagState.items.filter((i) => !a.includes(i));
  playState.leg++;
  chime();
  bagState.focus = 0;
  playState.player.stability = 100;
  let ratio = condition(a);
  playState.player.hp = min(100, playState.player.hp + round(22 * ratio));
  playState.player.armor = min(75, playState.player.armor + round(12 * ratio));
  playState.player.ammo = playState.player.ammo.map((n, j) =>
    ammoItem(j) ? min(ammoCaps[j], n + round([3, 10, 3, 2][j] * ratio)) : 0,
  );
  weigh();
  if (playState.leg === 4) {
    menu("done");
    saveBest();
    return;
  }
  if (playState.leg === 2) {
    order();
    message(playState.run.receipt, 5);
    release();
    return;
  }
  message("ДОСТАВКА   " + playState.run.receipt, 4);
}
function respawn() {
  playState.run.deaths++;
  let s = worldState.stops[playState.leg];
  setLevel(s.level);
  playState.player.x = s.x;
  playState.player.y = s.y;
  playState.player.angle = facingExit(playState.player);
  playState.player.hp = 100;
  playState.player.stability = 100;
  playState.player.armor = 15;
  playState.player.inv = 4;
  if (ammoItem(0)) playState.player.ammo[0] = max(6, playState.player.ammo[0]);
  weigh();
  normalizeGun();
  sceneState.hitDirs = [];
  worldState.shots = [];
  sceneState.hitFX = 0;
  play();
  message("СВЯЗЬ ВОССТАНОВЛЕНА");
}

export { condition, finishDelivery, message, play, respawn, start };
