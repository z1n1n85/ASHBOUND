import { g } from "../engine/canvas.js";
import { ice, ink, amber, grey, path, rect, box } from "../engine/draw.js";
import { N } from "../engine/grid.js";
import { label } from "../engine/font.js";
import { playState as game } from "../state/play.js";
import { worldState as world } from "../state/world.js";
import { relief } from "./frames.js";
import { sealOf } from "../art/seals.js";

export function radar(){
  const lift=game.run.reader || 0;
  if(lift<=0)return;
  const p=game.player, scale=12, rotation=-Math.PI/2-p.angle;
  g.save();
  g.translate(274,392+Math.round(560*(1-lift)**2)+Math.sin(game.walk)*3);
  // Bracer straps and raised metal housing.
  path([-320,259,-155,-70,-41,80,-148,357,-333,366],ink);
  for(let i=0;i<5;i++){
    const x=-234+i*21,y=252-i*37;
    path([x-70,y,x-30,y-64,x+97,y-7,x+77,y+33,x+11,y+44],"#584941");
    path([x-54,y,x-26,y-52,x+80,y-9,x+68,y+14,x+12,y+32],"#1e1f29");
  }
  relief(-166,-150,332,300,"vault");
  rect(-135,-121,270,242,ink);
  g.save();
  g.beginPath();g.rect(-132,-118,264,236);g.clip();
  g.save();g.rotate(rotation);g.scale(scale,scale);g.translate(-p.x,-p.y);
  for(let y=Math.max(0,Math.floor(p.y)-15);y<=Math.min(N-1,p.y+15);y++)
    for(let x=Math.max(0,Math.floor(p.x)-15);x<=Math.min(N-1,p.x+15);x++){
      const n=x+y*N;
      if(world.walls[n])continue;
      g.fillStyle=world.arch.visited?.[n]?"#586b80":world.arch.deck[n]?"#405548":"#354256";
      g.fillRect(x,y,1.04,1.04);
      if(world.wind[n] || world.arch.exposed[n]){
        g.fillStyle="#c9aa78";
        g.fillRect(x+.15,y+.18,.7,.1);
      }
      if(world.arch.shutter[n] || world.arch.ramp[n]){
        g.fillStyle=amber;
        g.fillRect(x+.2,y+.25,.6,.5);
      }
    }
  g.restore();
  for(let i=0;i<48;i++){
    g.save();
    g.rotate(Math.PI*i/24);
    rect(-1,-93,2,i%6===0?8:3,i%6===0?ice:grey);
    g.restore();
  }
  for(let y=-115;y<120;y+=5)rect(-134,y,268,1,"#78c2d126");
  for(let r of [47,94]){
    g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.strokeStyle="#78c2d157";g.lineWidth=1;g.stroke();
  }
  for(const o of [...world.arch.sites,...game.run.pins]){
    if(o.level!=null && o.level!==world.level)continue;
    const dx=o.x-p.x,dy=o.y-p.y;
    let x=(dx*Math.cos(rotation)-dy*Math.sin(rotation))*scale;
    let y=(dx*Math.sin(rotation)+dy*Math.cos(rotation))*scale;
    const factor=Math.max(1,Math.abs(x)/117,Math.abs(y)/103);
    x/=factor;y/=factor;
    if(o.mapId)sealOf(o,x,y,1);
    else{
      rect(x-10,y-10,20,20,ink);
      box(x-10,y-10,20,20,o.kind?grey:ice,1);
      label(o.kind==="cliff"?"С":o.kind==="lift"?"Л":o.id,x,y,14,o.kind?amber:ice,"center");
    }
  }
  path([0,-14,11,11,0,8,-11,11],ink);
  path([0,-11,8,8,0,5,-8,8],ice);
  g.restore();
  const charge = 1-Math.max(0,(game.run.nextPulse||0)-game.gameTime)/8;
  rect(-68,115,136,9,ink);
  for(let i=0;i<12;i++)rect(-65+11*i,117,9,4,(i+1)/12<=charge?ice:"#584941");
  g.restore();
}
