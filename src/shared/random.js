function rng(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

let stream = rng(93);
function reseed(seed) {
  stream = rng(seed);
}
const rand = () => stream(),
  ri = (n) => Math.floor(rand() * n),
  pick = (a) => a[ri(a.length)];

export { pick, rand, reseed, ri, rng };
