// Positions are in grid units. Each socket is centred on one cell, even on long edges.
export function sockets(q) {
  const turn = q.turn || 0;
  let w = turn % 2 ? q.h : q.w,
    h = turn % 2 ? q.w : q.h;
  const blood = q.slot === 4 || ["Плазма", "Сыворотка"].includes(q.name);
  const ports = [
    [0, 0.5, -1, 0, "+"],
    [w, 0.5, 1, 0, "+"],
    [0.5, 0, 0, -1, blood ? "К" : "="],
    [0.5, h, 0, 1, blood ? "К" : "="],
  ];
  return ports.map(([x, y, dx, dy, glyph]) => {
    let height = h;
    for (let i = 0; i < turn; i++) {
      [x, y, dx, dy] = [height - y, x, -dy, dx];
      height = i % 2 ? h : w;
    }
    return { q, x: q.x + x, y: q.y + y, dx, dy, glyph };
  });
}
export function evaluatePack(pack, ammo = []) {
  const relics = new Set(),
    safe = new Set(),
    guns = new Set(),
    seams = [],
    open = new Map(),
    vertical = new Map();
  let base = false,
    blood = false,
    trinity = false;
  for (const q of pack) {
    if (q.right || !(q.hp > 0) || (q.equip === "ammo" && !ammo[q.slot])) continue;
    if (q.equip === "relic") relics.add(q.relic);
    for (const port of sockets(q)) {
      const key = port.x + "," + port.y,
        other = open.get(key);
      open.set(key, port);
      if (!other || other.glyph !== port.glyph || other.dx !== -port.dx || other.dy !== -port.dy)
        continue;
      const pair = [q, other.q],
        gun = pair.find((i) => i.equip === "gun"),
        pouch = pair.find((i) => i.equip === "ammo");
      if (port.glyph === "+") {
        if (!pair.some((i) => !i.equip)) continue;
        for (const item of pair) if (!item.equip) safe.add(item);
        base ||= pair.some((i) => i.kg >= 10);
      } else if (port.glyph === "К") {
        if (!gun || !pair.some((i) => !i.equip)) continue;
        blood = true;
      } else {
        if (!gun || (pouch ? gun.slot !== pouch.slot : !pair.some((i) => !i.equip))) continue;
        guns.add(gun.slot);
      }
      seams.push(port);
      if (port.dy)
        for (const item of pair) {
          if (vertical.has(item)) trinity = true;
          vertical.set(item, true);
        }
    }
  }
  return { relics, safe, guns, seams, base, blood, trinity };
}
