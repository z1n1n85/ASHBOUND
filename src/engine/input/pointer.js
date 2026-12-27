import { el } from "../rendering/canvas.js";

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
export function releasePointer() {
  if (document.pointerLockElement) document.exitPointerLock();
}
export function captured() {
  return !!document.pointerLockElement;
}
export { fullscreen, lock };
