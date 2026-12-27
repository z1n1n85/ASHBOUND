import { abs, max } from "../../shared/math.js";

const deviceState = {
  keys: new Set(),
  pad: null,
  padLast: [],
  usingPad: false,
  hold: {},
  mouseX: 0,
  mouseY: 0,
  mouseFire: false,
  mouseAim: false,
  unlockOnNext: false,
};

export { deviceState };

export const keyName = (kb, xbox) => (deviceState.usingPad ? xbox : kb);

const axis = (i) => {
    let n = deviceState.pad?.axes[i] || 0;
    return Math.sign(n) * max(0, (abs(n) - 0.17) / 0.83);
  },
  btn = (i) => !!deviceState.pad?.buttons[i]?.pressed;
export { axis, btn };
