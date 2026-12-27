import { N, D, cell, center } from '../../features/world/grid.js';
import { worldState as w } from '../../features/world/world.js';
import { dist } from '../../shared/math.js';
import { rand, pick } from '../../shared/random.js';
import { shuffle } from '../../features/navigation/routes.js';
import { RISE } from '../../content/world/constants.js';
import { sealWalls } from './map.js';

// TinyKeep: scatter rectangles, separate, triangulate, MST, restore loops.
let layout;
function generate(){
 for(let attempt=0;attempt<100;attempt++){
  const normal=()=>Math.sqrt(-2*Math.log(Math.max(1e-9,rand())))*Math.cos(6.283185*rand());
  const rooms=Array.from({length:65},()=>({x:80+normal()*18,y:80+normal()*18,w:Math.max(5,Math.min(30,Math.round(12+normal()*6))),h:Math.max(5,Math.min(30,Math.round(12+normal()*6)))}));
  for(let t=0;t<100;t++)for(let i=0;i<rooms.length;i++)for(let j=i+1;j<rooms.length;j++){
   const a=rooms[i],b=rooms[j],dx=b.x-a.x,dy=b.y-a.y,ox=(a.w+b.w)/2+2-Math.abs(dx),oy=(a.h+b.h)/2+2-Math.abs(dy);
   if(ox>0&&oy>0){if(ox<oy){a.x-=Math.sign(dx||1)*ox*.51;b.x+=Math.sign(dx||1)*ox*.51;}else{a.y-=Math.sign(dy||1)*oy*.51;b.y+=Math.sign(dy||1)*oy*.51;}}
  }
  const valid=rooms.filter(r=>r.x-r.w/2>4&&r.x+r.w/2<156&&r.y-r.h/2>4&&r.y+r.h/2<156).map(r=>({...r,x:Math.floor(r.x)+.5,y:Math.floor(r.y)+.5}));
  const main=valid.filter(r=>r.w>=10&&r.h>=10);if(main.length<20)continue;
  const links=new Map();
  for(let i=0;i<main.length;i++)for(let j=i+1;j<main.length;j++)for(let k=j+1;k<main.length;k++){
   const a=main[i],b=main[j],c=main[k],d=2*(a.x*(b.y-c.y)+b.x*(c.y-a.y)+c.x*(a.y-b.y));if(Math.abs(d)<1e-8)continue;
   const A=a.x*a.x+a.y*a.y,B=b.x*b.x+b.y*b.y,C=c.x*c.x+c.y*c.y,x=(A*(b.y-c.y)+B*(c.y-a.y)+C*(a.y-b.y))/d,y=(A*(c.x-b.x)+B*(a.x-c.x)+C*(b.x-a.x))/d,r=(x-a.x)**2+(y-a.y)**2;
   if(main.some((p,l)=>l!==i&&l!==j&&l!==k&&(p.x-x)**2+(p.y-y)**2<r-1e-7))continue;
   for(const [u,v] of [[i,j],[i,k],[j,k]])links.set(u+':'+v,{u,v,d:dist(main[u],main[v])});
  }
  const parent=main.map((_,i)=>i),find=i=>parent[i]===i?i:find(parent[i]),tree=[],extra=[];
  for(const e of [...links.values()].sort((a,b)=>a.d-b.d)){const u=find(e.u),v=find(e.v);if(u!==v){parent[u]=v;tree.push(e);}else extra.push(e);}
  if(tree.length!==main.length-1)continue;
  const edges=[...tree,...shuffle(extra).slice(0,Math.ceil(extra.length*.20))],adj=main.map(()=>[]);for(const {u,v} of edges){adj[u].push(v);adj[v].push(u);}
  function distances(start){const d=main.map(()=>Infinity),q=[start];d[start]=0;for(const u of q)for(const v of adj[u])if(d[v]===Infinity){d[v]=d[u]+1;q.push(v);}return d;}
  const ds=main.map((_,i)=>distances(i));
  const ranked=main.map((_,i)=>i).sort((a,b)=>main[b].w*main[b].h-main[a].w*main[a].h);
  const largest=new Set(ranked.slice(0,Math.ceil(main.length*.15)));

  for(let trial=0;trial<500;trial++){
   const deserts=new Set(largest);
   const candidates=ranked.filter(i=>!deserts.has(i)&&adj[i].length>=2&&main[i].w>=12&&main[i].h>=12);
   const arenas=shuffle(candidates).slice(0,6);if(arenas.length<6)continue;
   const blocked=new Set(arenas);
   for(const i of arenas)for(const j of adj[i])if(!blocked.has(j))deserts.add(j);
   const shelters=[];
   for(const i of shuffle(main.map((_,i)=>i).filter(i=>!blocked.has(i)))){
    if(arenas.every(j=>dist(main[i],main[j])>=30)&&shelters.every(j=>ds[i][j]>=4&&dist(main[i],main[j])>=30))shelters.push(i);if(shelters.length===5)break;
   }
   if(shelters.length!==5)continue;
   const depth=main.map((_,i)=>Math.min(...shelters.map(j=>ds[j][i])));
   arenas.sort((a,b)=>ds[shelters[0]][a]-ds[shelters[0]][b]);
   return {main,valid,edges,shelters,depth,arenas,deserts};
  }
 }
 throw Error('TinyKeep room graph constraints unsatisfied');
}
export function labyrinthSites(){layout=generate();return layout.shelters.map(i=>({...layout.main[i]}));}
export function buildWasteland(nodes,sites,{addEnemy,appoint,supply,ammoType}){
 const len=N*N,B={sites,nodes,room:new Uint8Array(len),shutter:Array(len),doors:[],high:new Float32Array(len),deck:new Uint8Array(len),ramp:Array(len),rooms:[],posts:[],halls:[],slabs:[],obstacles:Array(len),exposed:new Uint8Array(len),spawnClear:new Uint8Array(len),courts:[],areas:[],landmarks:[],arena:new Uint8Array(len),terrain:null,landscape:new Uint8Array(len)};
 const {main,valid,edges,shelters,depth,arenas,deserts}=layout;
 w.walls.fill(7);w.zone.fill(0);const open=n=>{w.walls[n]=0;w.zone[n]=1;};
 const rect=r=>{const a=[];for(let y=Math.floor(r.y-r.h/2);y<Math.floor(r.y-r.h/2)+r.h;y++)for(let x=Math.floor(r.x-r.w/2);x<Math.floor(r.x-r.w/2)+r.w;x++)a.push(x+y*N);return a;};
 const corridor=new Set(), spine=new Set();
 for(const {u,v} of edges){let x=Math.floor(main[u].x),y=Math.floor(main[u].y),tx=Math.floor(main[v].x),ty=Math.floor(main[v].y);const paint=()=>{spine.add(x+y*N);for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)corridor.add(x+i+(y+j)*N);};const stepX=()=>{while(x!==tx){paint();x+=Math.sign(tx-x);}},stepY=()=>{while(y!==ty){paint();y+=Math.sign(ty-y);}};if(rand()<.5){stepX();stepY();}else{stepY();stepX();}paint();}
 for(const n of corridor){open(n);B.landscape[n]=2;}
 for(const r of valid)if(main.includes(r)||rect(r).some(n=>corridor.has(n))){const i=main.indexOf(r),type=i>=0&&deserts.has(i)?1:2;for(const n of rect(r)){open(n);B.landscape[n]=type;}}
 B.roomGraph={rooms:main,edges,shelters,arenas,deserts:[...deserts]};
 const gates=arenas.map(i=>main[i]),masks=gates.map((r,k)=>{
   const x0=Math.floor(r.x-r.w/2),y0=Math.floor(r.y-r.h/2),cw=Math.max(3,Math.floor(r.w*.30)),ch=Math.max(3,Math.floor(r.h*.30));
   const tiles=rect(r).filter(n=>{const x=n%N-x0,y=Math.floor(n/N)-y0;const notch=(x<cw&&y<ch)||(x>=r.w-cw&&y>=r.h-ch);if(notch&&!corridor.has(n)){w.walls[n]=7;w.zone[n]=0;B.landscape[n]=0;return false;}return true;});
   for(const n of tiles){B.arena[n]=k+1;open(n);}return tiles;
 });
 // Three base elevations on one continuous map, assigned after the planar graph.
 const graphDepth=main.map(()=>-1),q=[shelters[0]];graphDepth[q[0]]=0;
 for(const u of q)for(const e of edges){const v=e.u===u?e.v:e.v===u?e.u:-1;if(v>=0&&graphDepth[v]<0){graphDepth[v]=graphDepth[u]+1;q.push(v);}}
 const maxDepth=Math.max(...graphDepth),levels=graphDepth.map(d=>Math.min(2,Math.floor(3*d/(maxDepth+1))));
 const owner=new Int16Array(len).fill(-1),base=new Float32Array(len),fixed=new Uint8Array(len);
 for(let i=0;i<main.length;i++)for(const n of rect(main[i]))if(!w.walls[n]){owner[n]=i;fixed[n]=1;base[n]=levels[i]*RISE;}
 // Interpolate between room plateaus using distance to each level, including walls for facade bases.
 const distances=Array.from({length:3},(_,l)=>{const d=new Int16Array(len).fill(32767),queue=[];for(let n=0;n<len;n++)if(fixed[n]&&levels[owner[n]]===l){d[n]=0;queue.push(n);}for(const n of queue)for(const step of D){const v=n+step;if(v>=0&&v<len&&Math.abs(v%N-n%N)<=1&&d[v]>d[n]+1){d[v]=d[n]+1;queue.push(v);}}return d;});
 for(let n=0;n<len;n++)if(!fixed[n]){let sum=0,weight=0;for(let l=0;l<3;l++){const f=1/Math.max(1,distances[l][n])**3;sum+=l*RISE*f;weight+=f;}base[n]=sum/weight;}
 B.terrain=base;B.roomGraph.levels=levels;B.roomGraph.rise=RISE;B.transition=new Uint8Array(len);
 for(let n=0;n<len;n++)if(!w.walls[n]&&!fixed[n]&&Math.abs(base[n]/RISE-Math.round(base[n]/RISE))>.04)B.transition[n]=1;
 const ends=[...deserts].slice(0,5).map(i=>main[i]);
 for(let n=0;n<len;n++){w.ground[n]=B.landscape[n]===2?1:0;if(w.walls[n])B.high[n]=1;}
  for(const [id,s] of sites.entries()){
    const m=cell(s), room={...s,id,type:1,doors:[]}; s.z=base[m]; B.rooms.push(room);
    for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){
      const n=m+x+y*N,edge=Math.max(Math.abs(x),Math.abs(y))===3;
      w.walls[n]=edge?10:0;w.zone[n]=0;B.room[n]=1;w.ground[n]=11;
    }
    const d=1,n=m+3*d,door={...center(n),n,d,open:0,want:false,type:1};w.walls[n]=0;B.shutter[n]=door;B.doors.push(door);room.doors.push(door);
  }
  for(let k=0;k<gates.length;k++){
    const radius=9, o=gates[k], tier=k>0&&k<=3?3:2;
    B.areas.push({tier,rooms:[o],x:o.x-radius,y:o.y-radius,w:19,h:19}); B.courts.push(o);
    const tiles=masks[k], spots=tiles.slice();
    for(const n of tiles){w.zone[n]=tier;w.ground[n]=tier===3?1:0;B.spawnClear[n]=1;}
    // Perimeter galleries and a central cross, with two opposed ramp entrances.
    const m=cell(o), tileSet=new Set(tiles), deck=new Set(), ramps=new Set();
    for(const n of tiles){const x=n%N-m%N,y=Math.floor(n/N)-Math.floor(m/N);if((x>=-1&&x<=0)||(y>=-1&&y<=0)||D.some(d=>!tileSet.has(n+d)))deck.add(n);}
    for(const side of [-1,1]){
      const v=side*N, ramp={...center(m+side*3*N),U:1,V:v,ux:1,uy:0,vx:0,vy:side,gallery:true,custom:true};
      const cells=[];for(let j=2;j<=5;j++)for(let i=-1;i<=0;i++)cells.push(m+i+j*v);
      if(!cells.every(n=>tileSet.has(n)))throw Error('Ramp outside arena');
      for(const n of cells){B.ramp[n]=ramp;ramps.add(n);deck.delete(n);}B.halls.push(ramp);
      // Low landing must remain on the ground; high landing joins central cross.
      for(let i=-1;i<=0;i++)deck.delete(m+i+6*v);
    }
    // Widen the perimeter inward only where needed to keep at least one third covered.
    if(deck.size<Math.ceil(tiles.length/3))for(const n of tiles){if(deck.size>=Math.ceil(tiles.length/3))break;if(!ramps.has(n)&&![-1,1].some(side=>[m+side*6*N,m-1+side*6*N].includes(n))&&D.some(d=>deck.has(n+d)))deck.add(n);}
    for(const n of deck){B.deck[n]=1;B.slabs.push({x:n%N,y:Math.floor(n/N),w:1,h:1});}
    const candidates=shuffle(spots.filter(n=>!B.ramp[n]));
    for(const n of candidates){if(w.enemies.filter(e=>B.arena[cell(e)]===k+1).length>=(tier===3?12:8))break; const q=center(n);if(w.enemies.every(e=>dist(e,q)>3.2)){addEnemy(q,pick([0,1,2,4,5,6,7]));const e=w.enemies.at(-1);if(e&&cell(e)===n)e.z=base[n];}}
    for(const e of w.enemies)if(B.arena[cell(e)]===k+1)e.arenaId=k+1;
    if(tier===3)appoint(k-1,B,w.enemies.find(e=>B.arena[cell(e)]===k+1));
    for(let j=0;j<4;j++){const n=candidates[j];if(n!==undefined){supply(center(n),j<2?0:j-1);if(j<2)ammoType(w.objects.at(-1),j+k);}}
  }
  for(const [kind,o] of ends.entries()){
    B.landmarks.push({...o,height:3,kind});
    B.pointsOfInterest??=[];B.pointsOfInterest.push({...o,id:kind%3});
  }
  const phaseX=Math.floor(rand()*11),phaseY=Math.floor(rand()*11);
  // Assign facade materials in coherent runs rather than one atlas tile
  // across the entire city. Preserve shelter walls and monument materials.
  for(let n=0;n<len;n++)if(w.walls[n]){
    const x=n%N,y=Math.floor(n/N);
    if(w.walls[n]===7&&B.high[n]<=3){
      const band=Math.floor(x/5)*17+Math.floor(y/5)*31+phaseX*7+phaseY;
      w.walls[n]=[2,3,4,5,6,7,8,9][band%8];
    }
    if(B.room[n])B.high[n]=3;
    if(D.some(d=>B.ramp[n+d]||B.deck[n+d]||Math.abs(B.terrain?.[n+d]||0)>.01))B.high[n]=Math.max(3,B.high[n]);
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
  sealWalls(w.walls,B.high,1);
  for(const e of [...w.enemies,...w.objects])e.z=base[cell(e)]||0;
  B.population=w.enemies.filter(e=>!e.boss).map(e=>({...e}));
  return B;
}
