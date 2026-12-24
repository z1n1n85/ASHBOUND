import { geometry } from "../../engine/physics/geometry.js";
import { cell, center, N, D } from "../../features/world/grid.js";

// A switch can only open a nonessential connection with a measurable detour.
export function cuts(B,walls,zone){
  const origin=geometry.flood(walls,N,D,B.ramp,cell(B.sites[0]));
  const candidates=[];
  for(const node of B.nodes)for(const d of [1,N]){
    const a=cell(node), b=a+d*8;
    if((d===1 && node.x>N-9)||b>=walls.length||!origin[a]||!origin[b])continue;
    let closed=false,ok=true;
    for(let n=a;n<=b;n+=d){
      if(zone[n]!==1||B.room[n]||B.ramp[n]||B.deck[n])ok=false;
      if(walls[n])closed=true;
    }
    if(!closed||!ok)continue;
    const back=geometry.flood(walls,N,D,B.ramp,a,b);
    let distance=0;
    for(let n=b;back[n]>0;n=back[n])distance++;
    if(distance<18)continue;
    const dir=originDistance(a)>originDistance(b)?d:-d;
    let n=dir===d?a:b;
    while(!walls[n+dir])n+=dir;
    candidates.push({n,a,b,d,distance});
  }
  function originDistance(n){
    let v=0;
    while(origin[n]>0){n=origin[n];v++}
    return v;
  }
  const picked=[], reserved=new Set();
  for(const cut of candidates.sort((a,b)=>b.distance-a.distance)){
    if(picked.some(p=>[p.a,p.b].includes(cut.a)||[p.a,p.b].includes(cut.b)))continue;
    const tiles=Array.from({length:9},(_,i)=>cut.a+i*cut.d);
    if(tiles.some(n=>reserved.has(n)))continue;
    tiles.forEach(n=>reserved.add(n));
    picked.push(cut);
    if(picked.length===5)break;
  }
  return picked;
}
