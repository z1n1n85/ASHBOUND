function evaluatePack(pack) {
  const { min, max } = Math;
  let a = pack.filter((q) => !q.equip && !q.right && q.hp > 0),
    safe = new Set(),
    link = false,
    seams = [];
  for (let q of a)
    for (let b of a)
      if (q !== b) {
        let n =
          q.x + q.w === b.x
            ? min(q.y + q.h, b.y + b.h) - max(q.y, b.y)
            : q.y + q.h === b.y
              ? min(q.x + q.w, b.x + b.w) - max(q.x, b.x)
              : 0;
        if (n >= 2) {
          safe.add(q);
          safe.add(b);
        }
        if (n > 0 && q.to !== b.to) link = true;
        if (n >= 2 || (n > 0 && q.to !== b.to)) seams.push({ q, b, n });
      }
  return { safe, link, seams, base: a.some((q) => q.kg >= 10 && q.y + q.h === 5) };
}

export { evaluatePack };
