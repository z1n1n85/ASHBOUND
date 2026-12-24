import { geometry } from "../../engine/physics/geometry.js";
import { cell, center, D, N } from "../world/grid.js";

// Reconstruct a fragment of a past journey, independent of the current cargo.
export function lostWalk(world, player, cycle) {
  const {arch,walls}=world;
  const back=geometry.flood(walls,N,D,arch.ramp,cell(player));
  const sources=[
    arch.courts,
    world.objects.filter(o=>o.kind==="loot" || o.kind==="cache"),
    world.enemies.filter(o=>o.boss || o.id===3),
    arch.sites
  ];
  for(let i=0;i<4;i++){
    let best;
    for(const o of sources[(cycle+i)%4]){
      const path=[];
      for(let n=cell(o);n>0 && back[n] && path.length<200;n=back[n])path.push(n);
      if(path.length>5 && back[path.at(-1)]===-1 && (!best||path.length<best.length))best=path;
    }
    if(best)return best.reverse().slice(1,16).map(center);
  }
  return [];
}
