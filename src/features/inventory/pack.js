// Ports are authored on the unrotated item; offsets count cells along an edge.
export function sockets(q) {
  const turn = q.turn || 0;
  let w = turn % 2 ? q.h : q.w, h = turn % 2 ? q.w : q.h;
  return (q.ports || []).map(({ side, color, offset = 0 }) => {
    let [x,y,dx,dy] = {left:[0,offset+.5,-1,0],right:[w,offset+.5,1,0],top:[offset+.5,0,0,-1],bottom:[offset+.5,h,0,1]}[side];
    let height = h;
    for (let i=0;i<turn;i++) {
      [x,y,dx,dy]=[height-y,x,-dy,dx];
      height=i%2?h:w;
    }
    return {q,x:q.x+x,y:q.y+y,dx,dy,glyph:color};
  });
}
export function evaluatePack(pack) {
  const relics=new Set(), safe=new Set(), seams=[], active=new Map(), ports=[];
  const items=pack.filter(q=>!q.right && q.hp>0);
  for(const q of items) {
    if(q.equip==='relic' && !q.affinity) relics.add(q.relic);
    ports.push(...sockets(q));
  }
  const counts=new Map();
  for(let i=0;i<ports.length;i++) for(let j=i+1;j<ports.length;j++) {
    const a=ports[i],b=ports[j];
    if(a.q===b.q || a.x!==b.x || a.y!==b.y || a.dx!==-b.dx || a.dy!==-b.dy || a.glyph!==b.glyph) continue;
    seams.push(a);
    for(const p of [a,b]) {
      const c=counts.get(p.q)||{}; c[p.glyph]=(c[p.glyph]||0)+1; counts.set(p.q,c);
    }
  }
  for(const q of items) {
    const bonus=q.affinity;
    if(!bonus || !Object.entries(bonus.requires).every(([color,n])=>(counts.get(q)?.[color]||0)>=n)) continue;
    active.set(q,bonus.effect);
    if(bonus.effect==='shield') safe.add(q);
    if(bonus.effect==='relic' && q.equip==='relic') relics.add(q.relic);
  }
  return {relics,safe,seams,active,base:false};
}
export function freeSprint(perks, omen) { return perks.relics.has(1) || omen==='grace'; }
