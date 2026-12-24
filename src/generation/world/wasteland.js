import { N, D, cell, center } from '../../features/world/grid.js';
import { worldState as w } from '../../features/world/world.js';
import { dist } from '../../shared/math.js';
import { rand, pick } from '../../shared/random.js';
import { shuffle } from '../../features/navigation/routes.js';
import { sealWalls } from './map.js';

export function buildWasteland(nodes, sites, {addEnemy, appoint, supply, ammoType}) {
  const len=N*N, B={sites, nodes, room:new Uint8Array(len), shutter:Array(len), doors:[], high:new Float32Array(len), deck:new Uint8Array(len), ramp:Array(len), rooms:[], posts:[], halls:[], slabs:[], obstacles:Array(len), exposed:new Uint8Array(len), spawnClear:new Uint8Array(len), courts:[], areas:[], landmarks:[], arena:new Uint8Array(len), terrain:new Float32Array(len)};
  const phase=rand()*6.28;
  for(let y=0;y<N;y++) for(let x=0;x<N;x++) {
    const n=x+y*N;
    const fade=Math.min(1,...sites.map(s=>Math.max(0,(Math.hypot(x+.5-s.x,y+.5-s.y)-5)/7)));
    B.terrain[n]=fade*(.65*Math.sin(x*.13+phase)+.48*Math.cos(y*.17-phase)+.25*Math.sin((x+y)*.19));
    w.ground[n]=Math.sin(x*.18+phase)+Math.cos(y*.16)>0?0:1;
  }
  for(const s of sites){
    const m=cell(s), room={...s,type:1,doors:[]}; B.rooms.push(room);
    for(let y=-3;y<=3;y++) for(let x=-3;x<=3;x++){
      const n=m+x+y*N, edge=Math.max(Math.abs(x),Math.abs(y))===3;
      w.walls[n]=edge?10:0; w.zone[n]=0; B.room[n]=1; w.ground[n]=11; B.terrain[n]=0;
    }
    for(const d of D){const n=m+3*d, door={...center(n),n,d,open:0,want:false,type:1};w.walls[n]=0;B.shutter[n]=door;B.doors.push(door);room.doors.push(door);}
  }
  const chosen=[];
  for(let k=0;k<5;k++){
    const radius=k<3?7:5;
    const pool=shuffle(nodes.filter(o=>o.x>radius+3&&o.y>radius+3&&o.x<N-radius-3&&o.y<N-radius-3&&sites.every(s=>dist(s,o)>radius+6)&&chosen.every(s=>dist(s,o)>radius+s.radius+3)));
    const o=pool[0]; if(!o) throw new Error("Arena placement failed");
    chosen.push({...o,radius}); const tier=k<3?3:2;
    B.areas.push({tier,rooms:[o],x:o.x-radius,y:o.y-radius,w:radius*2+1,h:radius*2+1}); B.courts.push(o);
    const spots=[];
    for(let y=-radius;y<=radius;y++) for(let x=-radius;x<=radius;x++){
      if(x*x+y*y>radius*radius)continue;
      const n=cell(o)+x+y*N; B.terrain[n]=0; w.ground[n]=tier===3?1:0; w.zone[n]=tier; B.arena[n]=k+1; B.spawnClear[n]=1;
      if(Math.abs(x)>2&&Math.abs(y)>2&&x%3===0&&y%3===0&&rand()<.65){w.walls[n]=pick([3,5,7]);B.high[n]=2.5+rand()*2;}
      else if(x*x+y*y<(radius-1)**2)spots.push(n);
    }
    const candidates=shuffle(spots);
    for(const n of candidates){if(w.enemies.filter(e=>B.arena[cell(e)]===k+1).length>=(tier===3?12:8))break; const q=center(n);if(w.enemies.every(e=>dist(e,q)>1.7))addEnemy(q,pick([0,1,2,4,5,6,7]));}
    if(k<3)appoint(k,B,w.enemies.find(e=>B.arena[cell(e)]===k+1));
    for(let j=0;j<4;j++){const n=candidates[j];if(n!==undefined){supply(center(n),j<2?0:j-1);if(j<2)ammoType(w.objects.at(-1),j+k);}}
  }
  const landmarks=[];
  for(const o of shuffle(nodes)){
    if(landmarks.length>=5)break;
    if(o.x<9||o.y<9||o.x>N-9||o.y>N-9||sites.some(s=>dist(s,o)<12)||chosen.some(s=>dist(s,o)<s.radius+5)||landmarks.some(s=>dist(s,o)<15))continue;
    const kind=landmarks.length, height=18+kind*3;
    landmarks.push(o); B.landmarks.push({...o,height,kind});
    for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){
      if(kind===1&&Math.abs(x)<2)continue;
      if(kind===2&&Math.abs(x)+Math.abs(y)>3)continue;
      if(kind===3&&Math.abs(y)>1)continue;
      if(kind===4&&Math.abs(x)>1&&Math.abs(y)>1)continue;
      const n=cell(o)+x+y*N;w.walls[n]=kind%2?7:10;B.high[n]=height-(Math.abs(x)+Math.abs(y))*.8; B.terrain[n]=0;
    }
  }
  for(let n=0;n<len;n++){
    const q=center(n);
    const f=Math.min(1,...chosen.map(o=>Math.max(0,(dist(q,o)-o.radius)/5)),...landmarks.map(o=>Math.max(0,(dist(q,o)-4)/5)));
    B.terrain[n]*=f;
  }
  sealWalls(w.walls,B.high);
  B.population=w.enemies.filter(e=>!e.boss).map(e=>({...e}));
  return B;
}
