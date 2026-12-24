import { rng } from "../../shared/random.js";

// Conduits use four ports encoded clockwise from north. Every pattern comes from a working circuit.
const relayRoutes = [
  [3, 0, 1, 2, 5],
  [3, 6, 7, 8, 5],
  [3, 4, 1, 2, 5],
  [3, 4, 7, 8, 5],
  [3, 0, 1, 4, 5],
  [3, 6, 7, 4, 5],
  [3, 0, 1, 4, 7, 8, 5],
  [3, 6, 7, 4, 1, 2, 5],
];
const turnPort = (n) => ((n << 1) & 15) | (n >>> 3);
function makeRelay(seed) {
  let r = rng(seed ^ 0x417368),
    path = relayRoutes[Math.floor(r() * relayRoutes.length)],
    ports = Array(9).fill(0);
  let delta = [-3, 1, 3, -1],
    port = (i, j) => 1 << delta.indexOf(j - i);
  for (let [k, i] of path.entries()) {
    let m = (k === 0 ? 8 : port(i, path[k - 1])) | (k === path.length - 1 ? 2 : port(i, path[k + 1]));
    let spins =
      k === 1 || k === path.length - 1 || k === 3 || r() < 0.32
        ? 3 - (r() < 0.28 && m !== 5 && m !== 10 ? 1 : 0)
        : 0;
    while (spins-- > 0) m = turnPort(m);
    ports[i] = m;
  }
  return { ports, focus: 3, powered: false, delay: 0, turns: 0 };
}
function traceRelay(ports) {
  let lit = Array(9).fill(false),
    last = -1,
    ready = false;
  if (ports[3] & 8) {
    let queue = [3];
    lit[3] = true;
    for (let i of queue) {
      last = i;
      if (i === 5 && ports[i] & 2) {
        ready = true;
        break;
      }
      for (let d = 0; d < 4; d++) {
        if (!(ports[i] & (1 << d))) continue;
        let j = i + [-3, 1, 3, -1][d];
        if (
          j < 0 ||
          j > 8 ||
          Math.abs((i % 3) - (j % 3)) > 1 ||
          lit[j] ||
          !(ports[j] & (1 << (d + 2) % 4))
        )
          continue;
        queue.push(j);
        lit[j] = true;
      }
    }
  }
  return { lit, ready, last };
}

export { makeRelay, relayRoutes, traceRelay, turnPort };
