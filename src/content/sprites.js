import { species } from "./enemies/enemies.js";
import { bosses } from "./enemies/bosses.js";
import { arsenal } from "./weapons/weapons.js";
import { cargo } from "./items/freight.js";
import { monuments } from "./props/monuments.js";

export const backgrounds = {
  tiles: "assets/textures/tiles-v2.png",
  letters: "assets/ui/blackletter.png",
  cover: "assets/ui/title.png",
  fallen: "assets/ui/fallen.png",
};
export const merchants = ["bellringer", "warden", "collector"];
export const firearms = arsenal.entries.filter((w) => w.ammo);
// The full authored rectangle includes the transparent margins used by animation rigs.
export const sprites = [];
function sequence(group, id, count = 1, anchor = [0.5, 1], direction = "front", offset = [0, 0]) {
  for (let frame = 0; frame < count; frame++) {
    const key =
      group + "/" + id + (direction === "front" ? "" : "-" + direction) + (count > 1 ? "-" + frame : "");
    sprites.push({ key, group, id, frame, direction, anchor, offset });
  }
}
for (const { id } of [...species, ...bosses.entries, { id: "echo" }]) sequence("enemies", id, 2);
for (const { id } of bosses.entries) {
  sequence("items", "heart-" + id);
  sequence("items", "relic-" + id);
}
for (const { id } of cargo.entries) sequence("items", id, 1, [0.5, 0.5]);
for (const id of ["ammo", "health", "bastion", "satchel"]) sequence("items", id);
for (const { id } of firearms) {
  sequence("weapons", id);
  sequence("weapons", "icon-" + id, 1, [0.5, 0.5]);
  sequence("items", "ammo-" + id);
}
for (const id of merchants) {
  sequence("merchants", id);
  sequence("merchants", "portrait-" + id, 1, [0, 0]);
}
for (const { id } of monuments.entries) sequence("props", id);
sequence("props", "terminal", 3);
sequence("props", "cartograph", 6);
sequence("hands", "fists", 6);
sequence("effects", "orb", 1, [0.5, 0.5]);
