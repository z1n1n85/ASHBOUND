function rng(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function resumeStream(next) {
  stream = next;
}
let stream = rng(93);
function reseed(seed) {
  stream = rng(seed);
}
const rand = () => stream(),
  ri = (n) => Math.floor(rand() * n),
  pick = (a) => a[ri(a.length)];

export { pick, rand, reseed, ri, rng };

export function shuffle(a, random = rand) {
  for (let j = a.length - 1; j > 0; j--) {
    let k = Math.floor(random() * (j + 1));
    [a[k], a[j]] = [a[j], a[k]];
  }
  return a;
}
