// Source paths are relative to the game page. Portable builds embed just these files.
const imageFiles = {
  wreck: "assets/characters/wreck.png",
  courtStatue: "assets/monuments/statue.png",
  courtWreck: "assets/monuments/wreck.png",
  courtFountain: "assets/monuments/fountain.png",
  fists: "assets/items/fists.png",
  sovereigns: "assets/characters/sovereigns.png",
  bastion: "assets/items/bastion.png",
  bellringer: "assets/characters/bellringer.png",
  relics: "assets/items/relics.png",
  arsenal: "assets/items/arsenal.png",
  sentinels: "assets/characters/sentinels.png",
  cover: "assets/ui/title.png",
  fallen: "assets/ui/fallen.png",
  actors: "assets/characters/actors.png",
  cargo: "assets/items/cargo.png",
  tiles: "assets/textures/tiles-v2.png",
  horde: "assets/characters/horde.png",
  knights: "assets/characters/knights.png",
  letters: "assets/ui/blackletter.png",
};
const embeddedArt = JSON.parse(document.querySelector("#embedded-art")?.textContent || "{}");
function imageResource(key) {
  const img = new Image();
  const file = imageFiles[key];
  img.src = embeddedArt[file] || file;
  return img;
}
export const wreck = imageResource("wreck");
export const monumentImages = ["courtStatue", "courtFountain", "courtWreck"].map(imageResource);
export const fistSheet = imageResource("fists");
export const fallen = imageResource("fallen");
const cover = imageResource("cover");
const atlases = [
  "actors",
  "cargo",
  "tiles",
  "horde",
  "knights",
  "letters",
  "sentinels",
  "arsenal",
  "relics",
  "bellringer",
  "bastion",
  "sovereigns",
].map(imageResource);

export { atlases, cover, imageFiles };
