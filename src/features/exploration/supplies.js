import { ammoCaps } from "../../content/weapons/weapons.js";

export function ammoType(o, i) {
  if (o.id === 0) {
    o.ammo = i % ammoCaps.length;
    o.size = 0.46;
  }
  return o;
}
export function createSupply(o, id, rand) {
  return ammoType(
    { x: o.x, y: o.y, z: o.z || 0, kind: "loot", size: 0.38, id },
    Math.floor(rand() * ammoCaps.length),
  );
}
