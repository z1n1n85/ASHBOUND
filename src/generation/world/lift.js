import { chime, rumble, sound } from "../../features/audio/audio.js";
import { clamp, floor } from "../../shared/math.js";
import { traceRelay, turnPort } from "./relay.js";
import { play } from "../../core/session.js";
import { menuState } from "../../ui/menu.js";
import { playState } from "../../features/player/play.js";
import { menu } from "../../ui/navigation.js";

function enterRelay() {
  menu("relay");
  menuState.selection = playState.run.relay.focus;
  playState.lockFire = 0.3;
  sound(84, 0.49, "triangle", 0.13, 42);
}
function relayTurn(i) {
  const a = playState.run.relay;
  if (a.powered || !a.ports[i]) return;
  a.focus = menuState.selection = i;
  a.ports[i] = turnPort(a.ports[i]);
  a.turns++;
  let flow = traceRelay(a.ports);
  sound(flow.lit[i] ? 357 : 151, 0.16, "triangle", 0.14, flow.lit[i] ? 525 : 83);
  rumble(40, 0.14);
  if (flow.ready) {
    a.powered = true;
    a.delay = 0.94;
    chime();
    rumble(200, 0.32);
  }
}
function relayKey(k, dx, dy) {
  let a = playState.run.relay;
  if (a.powered) return;
  if (k === "back" || k === "pause") {
    play();
    return;
  }
  if (k === "yes" || k === "go" || k === "swap") {
    relayTurn(menuState.selection);
    return;
  }
  if (dx || dy) {
    let x = clamp((menuState.selection % 3) + dx, 0, 2),
      y = clamp(floor(menuState.selection / 3) + dy, 0, 2);
    a.focus = menuState.selection = x + 3 * y;
  }
}

export { enterRelay, relayKey, relayTurn };
