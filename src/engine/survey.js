import { sealOf } from "../art/seals.js";
import { ice, ink, amber, red, rect, box } from "./draw.js";
import { label } from "./font.js";
import { N, center } from "./grid.js";
import { depthMap } from "./raster.js";
import { playState as game } from "../state/play.js";
import { worldState as world } from "../state/world.js";

export function survey(v, dx, dy, eye, hor, F, W, H) {
  const pulse = game.run.pulse;
  const age = pulse ? game.gameTime - pulse.start : Infinity;
  if (age >= 3 || pulse.level !== world.level) return;
  const radius = Math.min(15, age * 22);
  function project(o, height, through = false) {
    const x = o.x-game.player.x, y=o.y-game.player.y, d=x*dx+y*dy;
    if (d < 0.18 || Math.hypot(o.x-pulse.x,o.y-pulse.y)>radius) return;
    const u=Math.round(W/2+F*(y*dx-x*dy)/d), t=Math.round(hor+F*(eye-height)/d);
    if(u<0 || u>=W || t<0 || t>=H || (!through && depthMap[t*W+u]<d-0.18)) return;
    return [u,t,d];
  }
  v.save();
  v.globalAlpha=Math.min(1,(3-age)*3);
  if(age<0.7){
    v.fillStyle=ice;
    for(let i=0;i<depthMap.length;i+=2){
      const d=depthMap[i];
      if(d>20)continue;
      const side=(i%W-W/2)*d/F;
      const distance=Math.hypot(game.player.x-pulse.x+d*dx-side*dy,game.player.y-pulse.y+d*dy+side*dx);
      if(Math.abs(distance-radius)<0.24)v.fillRect(i%W,Math.floor(i/W),1,1);
    }
  }
  for(const step of world.arch.steps || []){
    const p=project(step,step.z+0.03);
    if(p)rect(p[0]-2,p[1],4,2,ice,v);
  }
  for(let y=Math.max(1,Math.floor(pulse.y)-15);y<=Math.min(N-2,pulse.y+15);y++)
    for(let x=Math.max(1,Math.floor(pulse.x)-15);x<=Math.min(N-2,pulse.x+15);x++){
      const n=y*N+x;
      if(world.walls[n] || !(world.wind[n] || world.zone[n]>=2))continue;
      const p=project(center(n),0.05);
      if(p) rect(p[0]-2,p[1],5,2,world.zone[n]===3?red:amber,v);
    }
  for(const pin of game.run.pins){
    if(pin.level!==world.level)continue;
    const x=pin.x-game.player.x,y=pin.y-game.player.y,d=x*dx+y*dy;
    if(d<0.2)continue;
    const u=W/2+F*(y*dx-x*dy)/d;
    if(u<0||u>=W)continue;
    const t=Math.max(30,Math.min(H-25,hor-34));
    rect(u-1,t,2,38,ice,v);
    rect(u-10,t-20,20,20,ice,v);
    label(pin.id,u,t-10,15,ink,"center","",v);
  }
  const glyphs={cliff:"С",lift:"Л",monument:"?",cache:"×",cartograph:"М",warden:"К",heart:"+",relic:"+"};
  for(const o of world.objects){
    if(o.used || !(o.mapId || glyphs[o.kind])) continue;
    const p=project(o,0.82,true);
    if(!p) continue;
    const [u,t]=p;
    if(o.mapId) sealOf(o,u,t,1,v);
    else {
      rect(u-9,t-9,18,18,ink,v);
      box(u-9,t-9,18,18,ice,1,v);
      label(glyphs[o.kind],u,t,13,ice,"center","",v);
    }
  }
  v.restore();
}
