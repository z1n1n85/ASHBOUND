import { N, D, cell, center } from '../../features/world/grid.js';
import { worldState as w } from '../../features/world/world.js';
import { dist } from '../../shared/math.js';
import { rand, pick } from '../../shared/random.js';
import { shuffle } from '../../features/navigation/routes.js';
import { sealWalls } from './map.js';

function layoutTransform(first){
  const flipX=first.x>80,flipY=first.y>80;
  return (x,y)=>({x:(flipX?159-x:x)+.5,y:(flipY?159-y:y)+.5});
}
export function labyrinthSites(){
  const first={x:rand()<.5?16.5:143.5,y:rand()<.5?16.5:143.5};
  const t=layoutTransform(first);
  return [[16,16],[80,16],[80,143],[16,143],[16,79]].map(([x,y])=>t(x,y));
}
export function buildWasteland(nodes, sites, {addEnemy, appoint, supply, ammoType}) {
  const len=N*N, B={sites, nodes, room:new Uint8Array(len), shutter:Array(len), doors:[], high:new Float32Array(len), deck:new Uint8Array(len), ramp:Array(len), rooms:[], posts:[], halls:[], slabs:[], obstacles:Array(len), exposed:new Uint8Array(len), spawnClear:new Uint8Array(len), courts:[], areas:[], landmarks:[], arena:new Uint8Array(len), terrain:new Float32Array(len)};
  w.walls.fill(7); w.zone.fill(0);
  const transform=layoutTransform(sites[0]);
  const point=(x,y)=>transform(x,y);
  const carve=(x,y,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
    const a=Math.floor(x)+i,b=Math.floor(y)+j;if(a<3||b<3||a>=N-3||b>=N-3)continue;
    const n=a+b*N;w.walls[n]=0;w.zone[n]=1;
  }};
  const road=(a,b,r)=>{const steps=Math.max(1,Math.ceil(dist(a,b)*2));for(let i=0;i<=steps;i++){
    const t=i/steps;carve(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,r);
  }};
  const path=(coords,r)=>{for(let i=1;i<coords.length;i++)road(point(...coords[i-1]),point(...coords[i]),r);};
  const plaza=(x,y,rx,ry)=>{for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++){
    if(Math.abs(i)+Math.abs(j)>rx+ry-3)continue;
    const q=point(x+i,y+j);carve(q.x,q.y,0);
  }};
  const gates=[[48,42],[120,43],[140,80],[120,116],[48,116],[49,79]].map(([x,y])=>point(x,y));
  const streets=[
    [[16,16],[16,42],[48,42]], [[48,42],[65,42],[65,16],[80,16]],
    [[80,16],[120,16],[120,43]], [[120,43],[140,43],[140,80]],
    [[140,80],[140,116],[120,116]], [[120,116],[120,143],[80,143]],
    [[80,143],[65,143],[65,116],[48,116]], [[48,116],[16,116],[16,143]],
    [[16,143],[5,143],[5,100],[49,100],[49,79]], [[49,79],[49,69],[30,69],[30,79],[16,79]]
  ];
  streets.forEach((s,i)=>path(s,[2,1,3,2,2,3,1,2,1,2][i]));
  for(const s of sites)carve(s.x,s.y,6);
  // Red arenas use distinct floor plans, not a square with scattered pillars.
  const arenaShape=(k,x,y)=>{
    if(k<3)return Math.abs(x)<=8&&Math.abs(y)<=8;
    if(k===3)return (Math.abs(y)<=4&&Math.abs(x)<=9)||(Math.abs(x+3)<=4&&Math.abs(y)<=8)||(x>=3&&x<=8&&y>=2&&y<=7);
    if(k===4)return (Math.abs(x)<=8&&Math.abs(y)<=3)||(x<=-3&&x>=-8&&Math.abs(y)<=8)||(x>=3&&x<=8&&Math.abs(y)<=7)||(Math.abs(x)<=4&&y>=5&&y<=8);
    return (Math.abs(x)<=3&&Math.abs(y)<=9)||(y<=-3&&y>=-8&&Math.abs(x)<=8)||(y>=3&&y<=8&&Math.abs(x)<=7)||(x>=3&&x<=7&&Math.abs(y)<=4);
  };
  for(const [k,o] of gates.entries())for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){
    if(arenaShape(k,x,y))carve(o.x+x,o.y+y,0);
  }
  // District interiors: irregular courts, parallel alleys, loops and cul-de-sacs.
  // Braided local mazes: a spanning tree plus extra links, with one
  // attachment per wing so that alternate routes do not bypass hostile gates.
  // Explicit local loops kept on their own side of each gate.
  const loops=[
    [[16,25],[27,25],[27,9],[8,9],[8,25],[16,25]],
    [[80,16],[80,6],[103,6],[103,16]],
    [[120,60],[105,60],[105,51],[95,51],[95,68],[105,68],[105,60]],
    [[140,92],[128,92],[128,103],[150,103],[150,92],[140,92]],
    [[80,143],[80,130],[95,130],[95,151],[80,151],[80,143]],
    [[16,79],[16,64],[6,64],[6,88],[16,88],[16,79]],
    [[65,42],[65,54],[80,54],[80,70],[65,70],[65,54]],
    [[16,143],[27,143],[27,130],[38,130],[38,151],[27,151],[27,143]]
  ];
  for(const p of loops)path(p,1);
  // Narrow cross-links and blind pockets inside each local loop.
  const links=[[[8,17],[27,17]],[[16,9],[16,25]],[[88,6],[88,16]],[[96,6],[96,16]],[[95,59],[105,59]],[[100,51],[100,68]],[[128,97],[150,97]],[[145,92],[145,103]],[[80,138],[95,138]],[[88,130],[88,151]],[[6,72],[16,72]],[[6,83],[16,83]],[[65,62],[80,62]],[[73,54],[73,70]],[[27,137],[38,137]],[[33,130],[33,151]]];
  for(const p of links)if(rand()<.85)path(p,1);
  const ends=[[27,9],[103,6],[95,68],[150,103],[95,151],[6,64],[80,70],[38,151],[6,88]].map(([x,y])=>{plaza(x,y,3,3);return point(x,y);});
  for(let n=0;n<len;n++){
    const q=center(n),x=q.x,y=q.y;
    w.ground[n]=Math.sin(x*.18)+Math.cos(y*.16)>0?0:1;
    if(w.walls[n])B.high[n]=3;
  }
  for(const s of sites){
    const m=cell(s), room={...s,type:1,doors:[]}; B.rooms.push(room);
    for(let y=-3;y<=3;y++) for(let x=-3;x<=3;x++){
      const n=m+x+y*N, edge=Math.max(Math.abs(x),Math.abs(y))===3;
      w.walls[n]=edge?10:0; w.zone[n]=0; B.room[n]=1; w.ground[n]=11; B.terrain[n]=0;
    }
    for(const d of D){const n=m+3*d, door={...center(n),n,d,open:0,want:false,type:1};w.walls[n]=0;B.shutter[n]=door;B.doors.push(door);room.doors.push(door);}
  }
  for(let k=0;k<gates.length;k++){
    const radius=9;
    const o=gates[k];
    const tier=k<3?3:2;
    B.areas.push({tier,rooms:[o],x:o.x-radius,y:o.y-radius,w:radius*2+1,h:radius*2+1}); B.courts.push(o);
    const spots=[];
    for(let y=-radius;y<=radius;y++) for(let x=-radius;x<=radius;x++){
      if(w.walls[cell(o)+x+y*N])continue;
      if(sites.some(s=>dist(s,center(cell(o)+x+y*N))<30))continue;
      const n=cell(o)+x+y*N; B.terrain[n]=0; w.ground[n]=tier===3?1:0; w.zone[n]=tier; B.arena[n]=k+1; B.spawnClear[n]=1;
      if(k<3&&Math.abs(x)>2&&Math.abs(y)>2&&x%3===0&&y%3===0&&rand()<.65){w.walls[n]=pick([3,5,7]);B.high[n]=3;}
      else if(Math.abs(x)<radius-1&&Math.abs(y)<radius-1)spots.push(n);
    }
    const candidates=shuffle(spots);
    for(const n of candidates){if(w.enemies.filter(e=>B.arena[cell(e)]===k+1).length>=(tier===3?12:8))break; const q=center(n);if(w.enemies.every(e=>dist(e,q)>1.7))addEnemy(q,pick([0,1,2,4,5,6,7]));}
    for(const e of w.enemies)if(B.arena[cell(e)]===k+1)e.arenaId=k+1;
    if(k<3)appoint(k,B,w.enemies.find(e=>B.arena[cell(e)]===k+1));
    for(let j=0;j<4;j++){const n=candidates[j];if(n!==undefined){supply(center(n),j<2?0:j-1);if(j<2)ammoType(w.objects.at(-1),j+k);}}
  }
  for(const [kind,o] of ends.entries()){
    if(kind<4||kind===7){
      const height=18+kind*3;B.landmarks.push({...o,height,kind});
      for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){
        if(kind===1&&Math.abs(x)<2)continue;
        if(kind===2&&Math.abs(x)+Math.abs(y)>3)continue;
        if(kind===3&&Math.abs(y)>1)continue;
        if(kind===4&&Math.abs(x)>1&&Math.abs(y)>1)continue;
        const n=cell(o)+x+y*N;w.walls[n]=kind%2?7:10;B.high[n]=height;B.terrain[n]=0;
      }
    }else if(kind===5){
      B.rooms.push({...o,id:5,type:1,doors:[]});
      for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){
        const n=cell(o)+x+y*N;w.zone[n]=0;B.room[n]=1;B.terrain[n]=0;w.ground[n]=11;
        if(Math.max(Math.abs(x),Math.abs(y))===3&&x!==0&&y!==0){w.walls[n]=10;B.high[n]=3;}
      }
    }else { B.courts.push(o); B.pointsOfInterest??=[];B.pointsOfInterest.push({...o,id:kind===4?2:kind===8?1:0}); }
  }
  // Small street packs, outside arenas and away from shelter doors.
  const street=shuffle(nodes.filter(q=>!w.walls[cell(q)]&&w.zone[cell(q)]===1&&sites.every(s=>dist(s,q)>32)));
  const packs=[];
  for(const q of street){
    if(packs.length>=14)break;
    if(packs.some(p=>dist(p,q)<9))continue;
    const spots=shuffle(Array.from({length:25},(_,i)=>cell(q)+(i%5-2)+(Math.floor(i/5)-2)*N).filter(n=>!w.walls[n]&&w.zone[n]===1&&sites.every(s=>dist(s,center(n))>=30)));
    let count=0;for(const n of spots){if(count>=2+Math.floor(rand()*2))break;const before=w.enemies.length;addEnemy(center(n),pick([0,1,2,4,5,6,7]));if(w.enemies.length>before){B.spawnClear[n]=1;count++;}}
    if(count)packs.push(q);
  }
  sealWalls(w.walls,B.high);
  B.population=w.enemies.filter(e=>!e.boss).map(e=>({...e}));
  return B;
}
