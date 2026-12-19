// Pure geometry, independent of player state, loot and combat rules.
const geometry = (() => {
  const { abs, floor } = Math;
  function trace(walls, N, x, y, dx, dy, limit = 70) {
    let ix = floor(x),
      iy = floor(y),
      sx = dx < 0 ? -1 : 1,
      sy = dy < 0 ? -1 : 1,
      ax = abs(1 / (dx || 1e-9)),
      ay = abs(1 / (dy || 1e-9)),
      tx = (dx < 0 ? x - ix : ix + 1 - x) * ax,
      ty = (dy < 0 ? y - iy : iy + 1 - y) * ay;
    for (;;) {
      let d, side;
      if (tx < ty) {
        d = tx;
        tx += ax;
        ix += sx;
        side = 0;
      } else {
        d = ty;
        ty += ay;
        iy += sy;
        side = 1;
      }
      if (d > limit) return null;
      let id = walls[iy * N + ix];
      if (id) return { d, side, id, u: side ? x + d * dx : y + d * dy };
    }
  }

  function flood(walls, N, D, ramp, start, stop = -1) {
    let back = new Int32Array(N * N),
      queue = new Int32Array(N * N),
      n = 1;
    queue[0] = start;
    back[start] = -1;
    for (let h = 0; h < n; h++) {
      let u = queue[h];
      if (u === stop) break;
      for (let d of D)
        if (!walls[u + d] && !back[u + d] && (!ramp?.[u + d] || u + d === stop)) {
          back[u + d] = u;
          queue[n++] = u + d;
        }
    }
    return back;
  }

  return { trace, flood };
})();

export { geometry };
