function evaluatePack(pack, ammo = []) {
  const { min, max } = Math;
  const active = pack.filter((q) => !q.right && q.hp > 0 && (q.equip !== "ammo" || ammo[q.slot] > 0));
  const safe = new Set(),
    seams = [];
  // Only test the right and bottom edges to record each contact once.
  for (const q of active) {
    for (const b of active) {
      const n =
        q.x + q.w === b.x
          ? min(q.y + q.h, b.y + b.h) - max(q.y, b.y)
          : q.y + q.h === b.y
            ? min(q.x + q.w, b.x + b.w) - max(q.x, b.x)
            : 0;
      if (n <= 0) continue;

      const hasAmmo = q.equip === "ammo" || b.equip === "ammo";
      const protects = (!q.equip || !b.equip) && (n >= 2 || hasAmmo);
      const links =
        !q.equip && !b.equip
          ? q.to !== b.to
          : hasAmmo && (q.equip === "gun" || b.equip === "gun") && q.slot === b.slot;
      if (protects) {
        if (!q.equip) safe.add(q);
        if (!b.equip) safe.add(b);
      }
      if (protects || links) seams.push({ q, b, n, protects, links });
    }
  }
  const base = active.some((q) => !q.equip && q.kg >= 10 && q.y + q.h === 5);
  return { safe, link: seams.some((s) => s.links), seams, base };
}

export { evaluatePack };
