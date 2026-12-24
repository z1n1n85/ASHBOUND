import { COLS, ROWS } from "../features/inventory/inventory.js";
import { sound } from "../features/audio/audio.js";
import { contactKey } from "../features/contracts/contact.js";
import { settingsKey } from "./screens/settings.js";
import { el } from "../engine/rendering/canvas.js";
import { clamp } from "../shared/math.js";
import { climbTap } from "../features/movement/climbing.js";
import { relayKey } from "../generation/world/lift.js";
import { message, play, respawn, start } from "../core/session.js";
import { atWarden, shopKey, shopOpen } from "../features/trading/trade.js";
import { declineOrder, closeMap, endBag, openMap, rotate, selectItem } from "../features/inventory/transfer.js";
import { togglePin } from "../features/navigation/pins.js";
import { visit } from "../features/movement/travel.js";
import { swapGun, takeLoot } from "../features/combat/weapons.js";
import { bagState } from "../features/inventory/bag.js";
import { deviceState } from "../features/player/device.js";
import { menuState } from "./menu.js";
import { playState } from "../features/player/play.js";


function fullscreen() {
  try {
    (document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen()
    ).catch(() => {});
  } catch {}
}
function lock() {
  try {
    el.requestPointerLock()?.catch(() => {});
  } catch {}
}
function release() {
  if (document.pointerLockElement) deviceState.unlockOnNext = true;
  deviceState.mouseFire = deviceState.mouseAim = false;
  if (document.pointerLockElement) document.exitPointerLock();
}
function menu(m) {
  menuState.clicks = [];
  menuState.sliderDrag = null;
  menuState.mode = m;
  menuState.selection = 0;
  deviceState.keys.clear();
  release();
  menuState.alertTime = 0;
}
function pause() {
  if (menuState.mode === "play") menu("pause");
}
function settings() {
  menuState.previous = menuState.mode;
  menuState.returnSelection = opts().findIndex(([, action]) => action === settings);
  menuState.settingsTab = 0;
  menu("settings");
}
function opts() {
  if (menuState.mode === "cancelLoad")
    return [
      ["К ПОГРУЗКЕ", () => menu("bag")],
      ["ОТКАЗАТЬСЯ", declineOrder],
    ];
  if (menuState.mode === "menu")
    return [
      [
        "ПРИНЯТЬ НОШУ",
        () => {
          menuState.introTime = 0;
          menuState.shot = -1;
          menu("intro");
        },
      ],
      ["НАСТРОЙКИ", settings],
    ];
  if (menuState.mode === "pause")
    return [
      ["ПРОДОЛЖИТЬ", play],
      ["НАСТРОЙКИ", settings],
      ["ЗАВЕРШИТЬ РЕЙС", () => menu("confirm")],
    ];
  if (menuState.mode === "confirm")
    return [
      ["ВЕРНУТЬСЯ", play],
      ["ВЫЙТИ В МЕНЮ", () => menu("menu")],
    ];
  if (menuState.mode === "dead")
    return [
      ["К ТЕРМИНАЛУ", respawn],
      ["ВЫЙТИ В МЕНЮ", () => menu("confirmDead")],
    ];
  if (menuState.mode === "confirmDead")
    return [
      ["ЕЩЁ ОДНА ПОПЫТКА", respawn],
      ["ВЫЙТИ В МЕНЮ", () => menu("menu")],
    ];

  if (menuState.mode === "done")
    return [
      ["ЕЩЁ ОДНА КЛЯТВА", () => start()],
      ["ПОВТОРИТЬ МАРШРУТ", () => start(playState.run.seed)],
      ["ГЛАВНОЕ МЕНЮ", () => menu("menu")],
    ];
  return [];
}

function act(k) {
  if (menuState.mode === "intro") {
    if (["yes", "go", "back", "pause"].includes(k)) start();
    return;
  }
  sound(k === "yes" ? 460 : 270, 0.06, "triangle", 0.07);
  let dx = +(k === "right") - (k === "left"),
    dy = +(k === "down") - (k === "up");
  if (menuState.mode === "contact") return contactKey(k, dx || dy);
  if (menuState.mode === "shop") {
    shopKey(k, dx, dy);
    return;
  }
  if (menuState.mode === "relay") {
    relayKey(k, dx, dy);
    return;
  }
  if (menuState.mode === "transit") return;
  if (menuState.mode === "climb") {
    if (k === "yes" || k === "go") climbTap();
    if (k === "back" || k === "pause") play();
    return;
  }
  if (menuState.mode === "play") {
    if (k === "bag") {
      if (bagState.dropped) return message("СНАЧАЛА ВЕРНИТЕ РЮКЗАК");
      bagState.loadout = false;
      bagState.focus = 0;
      bagState.hand = null;
      menu("bag");
    }
    if (k === "map" && !openMap()) message("КАРТА У СИНЕГО ЭКРАНА В УГЛУ УБЕЖИЩА");
    if (k === "pause" || (k === "back" && !deviceState.usingPad)) pause();
    if (k === "swap" || k === "gunNext" || k === "gunPrev") swapGun(k === "gunPrev" ? -1 : 1);
    if (k === "yes" || k === "use") {
      visit();
    }
    if (k === "trade" && atWarden()) shopOpen();
    if (k === "extra") {
      if (deviceState.usingPad && openMap()) return;
      if (atWarden() && deviceState.usingPad) shopOpen();
      else takeLoot();
    }
    return;
  }
  if (menuState.mode === "bag") {
    if (k === "back") {
      endBag(true);
      return;
    }
    if (k === "yes" || k === "use" || (bagState.hand && k === "go")) {
      selectItem();
      return;
    }
    if (k === "extra") {
      if (!bagState.hand) selectItem();
      else bagState.hand.right = !bagState.hand.right;
    }
    if (k === "swap") rotate();
    if (dx || dy) {
      if (bagState.hand) {
        let x = bagState.hand.x + dx;
        if (x < 0 && bagState.hand.right) {
          bagState.hand.right = false;
          x = COLS - bagState.hand.w;
        } else if (x > COLS - bagState.hand.w && !bagState.hand.right) {
          bagState.hand.right = true;
          x = 0;
        }
        bagState.hand.x = clamp(x, 0, COLS - bagState.hand.w);
        bagState.hand.y = clamp(bagState.hand.y + dy, 0, ROWS - bagState.hand.h);
      } else if (bagState.items.length)
        bagState.focus = (bagState.focus + dx + dy + bagState.items.length) % bagState.items.length;
    }
    if (!bagState.hand && (k === "bag" || k === "pause" || k === "go")) endBag();
    return;
  }
  if (menuState.mode === "settings") return settingsKey(k, dx, dy);
  if (menuState.mode === "map") {
    if(k==="yes")return togglePin();
    if (["map", "back", "pause", "go"].includes(k) || (deviceState.usingPad && k === "extra"))
      closeMap();
    if (dy) menuState.mapLevel = clamp(menuState.mapLevel - dy, 0, 2);
    return;
  }
  let a = opts();
  if (dx || dy) menuState.selection = (menuState.selection + dy + dx + a.length) % a.length;
  if (k === "yes" || k === "go") a[menuState.selection]?.[1]();
  if (k === "pause" || k === "back") {
    if (menuState.mode === "cancelLoad") menu("bag");
    else if (menuState.mode === "pause") play();
    else if (menuState.mode === "confirm") menu("pause");
    else if (menuState.mode === "confirmDead") menu("dead");
  }
}

export { act, fullscreen, lock, menu, opts, pause, release };
