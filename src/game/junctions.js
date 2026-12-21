import { N, D, cell, center } from "../engine/grid.js";
import { geometry } from "../engine/geometry.js";

// Signs give the first walkable turn toward two different local destinations.
export function junctions(arch, walls, zone, nodes) {
  const routes=arch.sites.map(site=>({site,back:geometry.flood(walls,N,D,arch.ramp,cell(site))}));
  const posts=[];
  for(const node of nodes){
    const n=cell(node);
    if(zone[n]!==1 || arch.room[n] || arch.deck[n] || arch.ramp[n] ||
       arch.courts.some(o=>cell(o)===n) || posts.some(o=>Math.hypot(o.x-node.x,o.y-node.y)<11)) continue;
    const exits=D.filter(d=>[1,2,3,4].every(k=>!walls[n+k*d]));
    if(exits.length<3)continue;
    const choices=[];
    for(const {site,back} of routes){
      if(back[n]<=0)continue;
      let u=n,length=0;
      while(back[u]>0){u=back[u];length++}
      choices.push({site,d:back[n]-n,length});
    }
    choices.sort((a,b)=>a.length-b.length);
    const arms=choices.filter((a,i)=>choices.findIndex(b=>b.d===a.d)===i).slice(0,2);
    if(!arms.length) continue;
    const edge=[-N-1,1-N,N+1,N-1].find(d=>!walls[n+d] && !arch.ramp[n+d] && !arch.deck[n+d]);
    if(!edge)continue;
    posts.push({...center(n+edge),kind:"post",arms,size:1.55,hidden:posts.length%4===3});
  }
  return posts;
}
