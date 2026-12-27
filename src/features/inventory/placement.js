import { sound } from "../audio/audio.js";
import { min } from "../../shared/math.js";
import { COLS, ROWS, pending, targetName, valid, weigh } from "./inventory.js";
import { message } from "../../core/transitions.js";
import { bagState } from "./bag.js";
import { menuState } from "../../ui/menu.js";

function selectItem() {
  if (!bagState.hand) {
    let q = bagState.items[bagState.focus];
    if (!q) return;
    bagState.hand = { ...q };
    if (q.right && !bagState.dropping) {
      bagState.hand.right = false;
      bagState.hand.x = bagState.hand.y = 0;
    } else if (bagState.dropping && q.to === bagState.receiver) bagState.hand.right = !q.right;
    menuState.alertTime = 0;
    return;
  }
  let i = bagState.items[bagState.focus];
  if (!valid(i, bagState.hand)) {
    message(
      bagState.hand.right && !bagState.dropping
        ? "НА СТОЛЕ НЕТ МЕСТА"
        : bagState.hand.right && i.equip
          ? "СНАРЯЖЕНИЕ НУЖНО ОСТАВИТЬ В РЮКЗАКЕ"
          : bagState.hand.right && i.to !== bagState.receiver
            ? "ДРУГОЙ ПОЛУЧАТЕЛЬ  /  " + targetName(i).toUpperCase()
            : "МЕСТО ЗАНЯТО",
      1.8,
    );
    sound(90, 0.12);
    return;
  }
  Object.assign(i, bagState.hand);
  bagState.hand = bagState.drag = null;
  menuState.alertTime = 0;
  weigh();
  sound(280, 0.1);
  let a = pending();
  if (a.length) bagState.focus = bagState.items.indexOf(a[0]);
}
function rotate() {
  if (!bagState.hand) selectItem();
  if (!bagState.hand) return;
  bagState.hand.turn = ((bagState.hand.turn || 0) + 1) % 4;
  [bagState.hand.w, bagState.hand.h] = [bagState.hand.h, bagState.hand.w];
  bagState.hand.x = min(COLS - bagState.hand.w, bagState.hand.x);
  bagState.hand.y = min(ROWS - bagState.hand.h, bagState.hand.y);
}
export { selectItem,rotate };
