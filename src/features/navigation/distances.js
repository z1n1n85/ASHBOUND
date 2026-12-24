import { cell, N, D } from "../world/grid.js";

// Orders use walking distances on the single map, avoiding hostile arenas.
export function measureRoutes({ layers, stops }) {
  const { walls, zone } = layers[1];
  const size=N*N;
  for(const from of stops){
    const distance=new Int32Array(size).fill(-1), queue=[cell(from)];
    distance[queue[0]]=0;
    for(let head=0;head<queue.length;head++){
      const n=queue[head];
      for(const d of D){const i=n+d;if(i<0||i>=size||walls[i]||zone?.[i]>=2||distance[i]!==-1)continue;
        distance[i]=distance[n]+1;queue.push(i);}
    }
    const reachable=stops.filter(s=>distance[cell(s)]>0);
    const nearest=Math.min(...reachable.map(s=>distance[cell(s)]));
    from.routes=reachable.filter(s=>distance[cell(s)]>nearest).map(s=>s.id);
  }
}
