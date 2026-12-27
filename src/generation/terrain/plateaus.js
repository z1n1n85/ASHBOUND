import { N } from "../../features/world/grid.js";
import { FLOOR_RISE } from "../../content/world/constants.js";

export function buildPlateaus(B, w, rect, corridor) {
  const { rooms, shelters } = B.roomGraph;
  const stride = N + 1, count = stride * stride, len = N * N;
  const corners = (n) => {
    const v = n % N + Math.floor(n / N) * stride;
    return [v, v + 1, v + stride, v + stride + 1];
  };
  const flat = new Uint8Array(len);
  for (const r of B.roomGraph.allRooms ?? rooms) for (const n of rect(r)) flat[n] = 1;
  const links = Array.from({length: count}, () => []);
  // Quarter-metre units: two orthogonal gradients of .25 remain below .5.
  for (let n = 0; n < len; n++) if (!w.walls[n]) {
    const [a,b,c,d] = corners(n), cost = corridor.has(n) && !flat[n] ? 1 : 0;
    for (const [u,v] of [[a,b],[a,c],[b,d],[c,d]]) {
      links[u].push([v,cost]); links[v].push([u,cost]);
    }
  }
  const roomVertices = rooms.map(r => [...new Set(rect(r).filter(n=>!w.walls[n]).flatMap(corners))]);
  const units = FLOOR_RISE * 4;
  function envelope(seeds) {
    const distance = new Int32Array(count).fill(1e9);
    const buckets = Array.from({length: units*2+1},()=>[]);
    for (const [v,h] of seeds) if (h < distance[v]) { distance[v]=h; buckets[h].push(v); }
    for (let h=0;h<buckets.length;h++) for (const v of buckets[h]) {
      if (distance[v]!==h) continue;
      for (const [u,c] of links[v]) if (h+c < distance[u] && h+c < buckets.length) {
        distance[u]=h+c; buckets[h+c].push(u);
      }
    }
    return distance;
  }
  const start = envelope(roomVertices[shelters[0]].map(v=>[v,0]));
  const levels = roomVertices.map(vs=>Math.min(2,Math.floor(Math.min(...vs.map(v=>start[v]))/units)));
  // Shortcuts and shared corridors constrain every room, not just MST edges.
  let field, changed;
  do {
    field = envelope(roomVertices.flatMap((vs,i)=>vs.map(v=>[v,levels[i]*units])));
    changed=false;
    for (let i=0;i<levels.length;i++) {
      const level=Math.min(levels[i],Math.floor(Math.min(...roomVertices[i].map(v=>field[v]))/units));
      if(level!==levels[i]) {levels[i]=level;changed=true;}
    }
  } while(changed);
  // Interpolate between lower and upper feasible envelopes, rather than
  // raising every corridor toward the global ceiling.
  const reverse = envelope(roomVertices.flatMap((vs,i)=>vs.map(v=>[v,(2-levels[i])*units])));
  const values = new Float32Array(count), fixed = new Uint8Array(count);
  for (let i=0;i<rooms.length;i++) for(const v of roomVertices[i]) { fixed[v]=1; values[v]=levels[i]*units; }
  // Each connected corridor component is bounded by the floors it actually joins.
  const seen=new Uint8Array(count);
  for(let v=0;v<count;v++) if(!fixed[v] && !seen[v] && links[v].length){
    const queue=[v], boundary=[]; seen[v]=1;
    for(const u of queue) for(const [j] of links[u]) {
      if(fixed[j]) boundary.push(values[j]);
      else if(!seen[j]) {seen[j]=1;queue.push(j);}
    }
    const low=boundary.length?boundary.reduce((a,b)=>Math.min(a,b),Infinity):0, high=boundary.length?boundary.reduce((a,b)=>Math.max(a,b),-Infinity):0;
    for(const u of queue) values[u]=Math.max(low,Math.min(high,units*2-reverse[u]));
  }
  const vertices=Float32Array.from(values,h=>h/4), base=new Float32Array(len);
  B.transition=new Uint8Array(len);
  B.terrainCorners=new Float32Array(len*4);
  for(let n=0;n<len;n++) {
    const [a,b,c,d]=corners(n).map(v=>vertices[v]);
    B.terrainCorners.set([a,b,c,d],n*4);
    base[n]=(a+d)/2;
    if(!w.walls[n] && (a!==b || a!==c || a!==d)) B.transition[n]=1;
  }
  B.terrain=base; B.terrainVertices=vertices;
  B.roomGraph.levels=levels; B.roomGraph.rise=FLOOR_RISE;
  return base;
}
