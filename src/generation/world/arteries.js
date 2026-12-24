import { N } from "../../features/world/grid.js";

// Cut a firing lane between two neighbouring rooms across the long axis.
// End at room centres so later shelter walls still control their own doors.
export function arteries(B, world) {
  B.lanes=[];
  B.exposed=new Int8Array(N*N);
  for(const a of B.areas){
    const horizontal=a.w>=a.h;
    const d=horizontal?1:N, side=horizontal?N:1;
    const start=horizontal?a.x:a.y, span=horizontal?a.w:a.h;
    const across=horizontal?a.h:a.w;
    const n=a.x+a.y*N+Math.floor(across/2)*side;
    const low=start>1?-5:0, high=start+span<N-1?span+4:span-1;
    const route=[];
    for(let i=low;i<=high;i++){
      const u=n+i*d;
      for(let j=-1;j<=1;j++){
        world.walls[u+j*side]=0;
        world.ground[u+j*side]=j===0?1:0;
        world.wind[u+j*side]=0;
      }
      route.push(u);
    }
    B.lanes.push(route);
  }
}

export function exposeGalleries(B,world) {
  // Upper balustrades catch gusts. Walking beneath them stays sheltered.
  for(const a of B.areas){
    const horizontal=a.w>=a.h;
    for(let y=1;y<a.h-1;y++)for(let x=1;x<a.w-1;x++){
      const i=a.x+x+(a.y+y)*N;
      const edge=horizontal?y:x, length=horizontal?x:y;
      if(B.deck[i] && edge<=3 && length>3 && length<(horizontal?a.w:a.h)-4)
        B.exposed[i]=a.tier===3?-1:1;
    }
  }
  for(const lane of B.lanes)for(const n of lane)
    if(!world.walls[n] && world.zone[n]>=2 && !B.deck[n] && !B.ramp[n]) world.ground[n]=1;
}
