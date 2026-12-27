import { portrait } from "./keepers.js";
import { canvas } from "../../engine/rendering/canvas.js";
import { stations } from "../../content/stations/keepers.js";
import { housings } from "./load.js";

const W = 144,
  H = 168;
export const housing = (style = 0) => housings[style];
// Keep the physical frame immutable. Composite only eight times per second, near the player.
const feed = canvas(W, H),
  pen = feed.getContext("2d");
let lastStation, lastTick;
export function terminalFrame(station, time) {
  const tick = Math.floor(time * 8);
  if (lastStation === station && lastTick === tick) return feed;
  lastStation = station;
  lastTick = tick;
  pen.clearRect(0, 0, W, H);
  pen.imageSmoothingEnabled = false;
  pen.drawImage(station.art, 0, 0);
  pen.drawImage(portrait(stations.get(station.contentId).face, tick / 8 + 4, 0, true), 51, 43);
  pen.fillStyle = "#78c2d145";
  pen.fillRect(51, 43 + (tick % 49), 42, 2);
  return feed;
}
