import { lostWalk } from "./echoes.js";
import { cell } from "../engine/grid.js";
import { sound } from "../engine/audio.js";
import { playState as game } from "../state/play.js";
import { worldState as world } from "../state/world.js";

export function scanButton(down) {
  const run=game.run;
  if(down)run.press=game.time;
  else if(run.press!=null){
    if(game.time-run.press<0.24)pulse();
    run.press=null;
  }
}
export function pulse() {
  const run = game.run;
  if (game.gameTime < run.nextPulse) {
    sound(113, 0.1);
    return;
  }
  const cycle=run.echoCycle??0;
  run.echoCycle=cycle+1;
  run.nextPulse = game.gameTime + 8;
  run.pulse = { walk: lostWalk(world,game.player,cycle), ghost: cycle%3===0, x: game.player.x, y: game.player.y, level: world.level, start: game.gameTime };
  sound(185, 0.65, "sine", 0.09, 900);
}

export function recordStep() {
  const track = world.arch.steps ??= [];
  const n = cell(game.player);
  const visited=world.arch.visited??=new Uint8Array(world.walls.length);
  visited[n]=1;
  if (track.at(-1)?.cell === n) return;
  track.push({cell: n, x:game.player.x, y:game.player.y, z:game.player.z || 0});
  if (track.length > 80) track.shift();
}
