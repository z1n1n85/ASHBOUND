function fullscreen() {
  try {
    (document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen()
    ).catch(() => {});
  } catch {}
}
function lock(el) {
  try {
    el.requestPointerLock()?.catch(() => {});
  } catch {}
}
export function releasePointer() {
  if (globalThis.document?.pointerLockElement) document.exitPointerLock();
}
export function captured() {
  return !!globalThis.document?.pointerLockElement;
}
export { fullscreen, lock };
