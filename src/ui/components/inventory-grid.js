import { clamp, floor } from "../../shared/math.js";
import { COLS, ROWS } from "../../features/inventory/inventory.js";
import { bagState } from "../../features/inventory/bag.js";
import { deviceState } from "../../features/player/device.js";
import { menuState } from "../menu.js";
import { selectItem } from "../../features/inventory/placement.js";

function pointGrid(x, y) {
  y -= menuState.slideY;
  if (!bagState.hand || y < GY || y >= GY + ROWS * GS) return false;
  let X = x >= RX ? RX : GX;
  if (x < X || x >= X + (X === RX && !bagState.dropping ? 532 : COLS * GS)) return false;
  bagState.hand.right = X === RX;
  let u = (x - X) / GS,
    v = (y - GY) / GS;
  bagState.hand.x = clamp(floor(u - (bagState.drag?.dx || 0)), 0, COLS - bagState.hand.w);
  bagState.hand.y = clamp(floor(v - (bagState.drag?.dy || 0)), 0, ROWS - bagState.hand.h);
  return true;
}
function pickFromGrid(j, x, y) {
  bagState.focus = j;
  let i = bagState.items[j];
  selectItem();
  bagState.drag = {
    x: deviceState.mouseX,
    y: deviceState.mouseY,
    dx: i.right && !bagState.dropping ? 0 : (deviceState.mouseX - x) / GS,
    dy: i.right && !bagState.dropping ? 0 : (deviceState.mouseY - menuState.slideY - y) / GS,
  };
}
export { pointGrid, pickFromGrid };
export const GX = 48,
  GY = 174,
  GS = 99,
  RX = 700;
