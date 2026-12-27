// Horizontal degrees. Keep the original 512 px camera pixel-identical at the first stop.
export const normalFov = 85,
  maxFov = 110;
export const viewState = { fov: normalFov };

export function focalLength(width, degrees = viewState.fov) {
  return degrees === normalFov ? width * (277 / 512) : width / (2 * Math.tan((degrees * Math.PI) / 360));
}

export function setFov(degrees) {
  if (!Number.isFinite(degrees)) return;
  viewState.fov = Math.max(normalFov, Math.min(maxFov, Math.round(degrees)));
  try {
    localStorage.setItem("ashFov", String(viewState.fov));
  } catch {}
}
