import { floor } from "../../shared/math.js";

export function free(walls, N, x, y, r) {
  let a = floor(x - r),
    b = floor(x + r),
    c = floor(y - r) * N,
    d = floor(y + r) * N;
  return !(
    walls[a + c] ||
    walls[a + d] ||
    walls[b + c] ||
    walls[b + d]
  );
}

