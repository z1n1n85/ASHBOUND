import { N, D, cell, center } from "../../features/world/grid.js";
import { geometry } from "../../engine/physics/geometry.js";

// Sections are [height, half-width, material, light, texture height].
// The renderer and projectiles use the same tapered silhouette.
function profile(count) {
  const top = .54 + count * .34;
  return [
    [0, .34],
    [.12, .34, 13, .85, .24],
    [.22, .21, 3, 1.3, .25],
    [.26, .21, 13, .85, .18],
    [.43, .18, 10, 1.35, .65],
    [.46, .18, 3, 1.2, .14],
    [.54, .33, 13, .8, .25],
    ...Array.from({ length: count }, (_, i) => [.54 + (i + 1) * .34, .33, null, 1.07, .5]),
    [top + .06, .36, 13, 1.25, .16],
    [top + .18, .20, 3, 1.3, .35],
    [top + .22, .20, 13, 1, .2],
    [top + .36, 0, 7, 1.8, .45],
  ];
}
const profiles = [null, profile(1), profile(2)];

export function postRadius(post, height) {
  const rings = post.rings;
  for (let i = 1; i < rings.length; i++) {
    const [upper, b] = rings[i];
    if (height > upper) continue;
    const [lower, a] = rings[i - 1];
    return a + (b - a) * (height - lower) / (upper - lower);
  }
  return 0;
}

// Prefer widely separated junctions that offer a real choice of directions.
function sparsePosts(posts) {
  const count = Math.min(5, Math.max(1, Math.floor(posts.length / 3)));
  const kept = [];
  while (posts.length && kept.length < count) {
    const score = p => Math.min(N, ...kept.map(q => Math.hypot(p.x-q.x, p.y-q.y))) + p.arms.length * 6;
    const best = posts.reduce((a,b) => score(b) > score(a) ? b : a);
    posts.splice(posts.indexOf(best), 1);
    kept.push(best);
  }
  return kept;
}

// Signs give the first walkable turn toward two different local destinations.
export function junctions(arch, { walls, zone, objects, enemies }) {
  const nodes = arch.posts ?? arch.nodes;
  const routes=arch.sites.map(site=>({site,back:geometry.flood(walls,N,D,arch.ramp,cell(site))}));
  const posts=[];
  for(const node of nodes){
    const n=cell(node);
    // Keep an open ring around the plinth. Reopening a shortcut only updates the arrows.
    if (!arch.posts && (objects.some(o => cell(o) === n) || enemies.some(o => cell(o) === n))) continue;
    if ([-N-1,-N,-N+1,-1,0,1,N-1,N,N+1].some(k => walls[n+k] || arch.ramp[n+k] || arch.transition?.[n+k])) continue;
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
    posts.push({...center(n), z: arch.terrain?.[n] || 0, arms, rings: profiles[arms.length]});
  }
  arch.posts = arch.posts ? posts : sparsePosts(posts);
  arch.posts.forEach((post) => { post.hidden = false; });
  arch.obstacles = arch.ramp.slice();
  for (const post of arch.posts) arch.obstacles[cell(post)] = post;
}
