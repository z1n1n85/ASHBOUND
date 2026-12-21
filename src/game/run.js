import { leaveRemains } from "./remains.js";
import { payment, credits } from "./payment.js";
import { stationArt } from "../art/metal.js";
import { heavens, worldArt } from "../art/world.js";
import { ammoCaps } from "../data/weapons.js";
import { chime } from "../engine/audio.js";
import { cell } from "../engine/grid.js";
import { max, min, round } from "../engine/math.js";
import { reseed } from "../engine/random.js";
import { contact } from "./contact.js";
import { makeLayers, setLevel } from "./layers.js";
import { saveBest } from "./profile.js";
import { makeRelay } from "./relay.js";
import { ammoItem, equipment, normalizeGun } from "./trade.js";
import { weigh } from "./transfer.js";
import { facingExit } from "./travel.js";
import { bagState } from "../state/bag.js";
import { deviceState } from "../state/device.js";
import { menuState } from "../state/menu.js";
import { playState } from "../state/play.js";
import { sceneState } from "../state/scene.js";
import { tradeState } from "../state/trade.js";
import { worldState } from "../state/world.js";
import { menu } from "../ui/navigation.js";

function start(seed = (Date.now() ^ (Math.random() * 2 ** 31)) >>> 0) {
  deviceState.unlockOnNext = false;
  playState.run = {
    seed,
    delivered: 0,
    accepted: 0,
    declined: 0,
    checkpoint: 0,
    quality: 0,
    kills: 0,
    deaths: 0,
    coins: 0,
    heard: [false, false, false],
    relay: makeRelay(seed),
  };
  bagState.beforeOrder = bagState.receiver = null;
  bagState.items = [
    { ...equipment(0), x: 2, y: 4, right: false },
    { ...equipment(3), x: 0, y: 4, right: false },
    { ...equipment(4), x: 6, y: 4, right: false },
  ];
  tradeState.purchase = null;
  reseed(seed);
  for (let z = 0; z < 3; z++) {
    worldArt(z);
    heavens[z] = sceneState.skyData;
  }
  stationArt();
  makeLayers();
  const o = worldState.stops[0],
    angle = facingExit(o);
  // Start across the room, facing the order terminal and the exit.
  const dx = Math.cos(angle),
    dy = Math.sin(angle);
  playState.player = {
    x: o.x - 2 * dx - 0.85 * dy,
    y: o.y - 2 * dy + 0.85 * dx,
    angle,
    hp: 100,
    armor: 25,
    stamina: 100,
    stability: 100,
    ammo: [18, 0, 0],
    gun: 0,
    cd: 0,
  };
  sceneState.kick =
    playState.lean =
    playState.aim =
    playState.walk =
    sceneState.flash =
    sceneState.hitFX =
    menuState.alertTime =
    sceneState.shake =
      0;
  playState.exhausted = false;
  bagState.focus = 0;
  bagState.hand = bagState.drag = null;
  bagState.dropping = bagState.loadout = false;
  weigh();
  play();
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
  const station = worldState.stops[bagState.receiver];
  const a = bagState.items.filter((i) => i.to === station.id);
  if (a.some((i) => i.heart != null)) station.request = null;
  const delta = payment(a, playState.run.coins);
  playState.run.coins += delta;
  playState.run.receipt = credits(delta) + "   /   БАЛАНС " + playState.run.coins + " КР";
  for (let q of a) {
    if (q.reply) (station.returns ??= []).push({ ...q.reply, orderId: q.orderId });
    playState.run.delivered++;
    playState.run.quality += q.hp;
  }
  bagState.items = bagState.items.filter((i) => !a.includes(i));
  playState.run.checkpoint = station.id;
  bagState.receiver = null;
  chime();
  bagState.focus = 0;
  playState.player.stability = 100;
  let ratio = condition(a);
  playState.player.ammo = playState.player.ammo.map((n, j) =>
    ammoItem(j) ? min(ammoCaps[j], n + round([3, 10, 3][j] * ratio)) : 0,
  );
  weigh();
  contact(station, a);
  if (playState.run.contact.completed) saveBest();
}
function respawn() {
  playState.run.deaths++;
  const cache = leaveRemains();
  bagState.focus = 0;
  playState.run.omen = null;
  playState.run.shadow = playState.run.combatEnd = 0;
  let s = worldState.stops[playState.run.checkpoint];
  setLevel(s.level);
  playState.player.x = s.x;
  playState.player.y = s.y;
  playState.player.angle = facingExit(playState.player);
  playState.player.hp = 100;
  playState.player.stability = 100;
  playState.player.armor = 15;
  if (ammoItem(0)) playState.player.ammo[0] = max(6, playState.player.ammo[0]);
  weigh();
  normalizeGun();
  sceneState.hitDirs = [];
  worldState.shots = [];
  sceneState.hitFX = 0;
  play();
  message(
    cache ? "УТРАЧЕНО   /   " + cache.name.toUpperCase() + "   /   × НА КАРТЕ" : "СВЯЗЬ ВОССТАНОВЛЕНА",
    3.4,
  );
}

export { condition, finishDelivery, message, play, respawn, start };
