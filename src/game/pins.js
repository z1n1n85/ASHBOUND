import { N, cell, center } from "../engine/grid.js";
import { mapProjection } from "../engine/compass.js";
import { menuState as m } from "../state/menu.js";
import { sceneState } from "../state/scene.js";
import { playState } from "../state/play.js";
import { worldState as w } from "../state/world.js";

export function cursorStep(dx,dy) {
  m.cursorX=Math.max(50,Math.min(673,m.cursorX+dx));
  m.cursorY=Math.max(48,Math.min(671,m.cursorY+dy));
}
export function togglePin() {
  const {c,s,scale}=mapProjection(sceneState.mapHeading??playState.player.angle,627/N,false);
  const x=(m.cursorX-361.5)/scale,y=(m.cursorY-359.5)/scale;
  const point={x:N/2+x*c+y*s,y:N/2-x*s+y*c};
  const pins=playState.run.pins;
  const index=pins.findIndex(o=>o.level===m.mapLevel && Math.hypot(o.x-point.x,o.y-point.y)*scale<12);
  if(index>=0){pins.splice(index,1);return;}
  if(pins.length>=3)return;
  if(point.x<0||point.y<0||point.x>=N||point.y>=N)return;
  const n=cell(point);
  if(w.layers[m.mapLevel].walls[n])return;
  pins.push({...center(n),level:m.mapLevel,id:[1,2,3].find(id=>!pins.some(p=>p.id===id))});
}
