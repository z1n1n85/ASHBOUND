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
