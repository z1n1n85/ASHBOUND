import { canvas } from "../engine/canvas.js";
import { rect, path, ink, amber, grey, ice } from "../engine/draw.js";
import { label } from "../engine/font.js";
import { sealOf } from "./seals.js";
import { N } from "../engine/grid.js";

export function signFrame(o, angle, lit) {
  const heading=Math.round(angle*4/Math.PI);
  const key=lit?heading:9;
  const cache=o.images??={};
  if(cache[key])return cache[key];
  const img=canvas(56,96),c=img.getContext("2d");
  rect(23,1,10,95,ink,c);
  rect(25,2,5,92,"#584941",c);
  rect(26,3,1,89,amber,c);
  for(let j=0;j<5;j++)rect(20+j%2,71+j*5,15,2,grey,c);
  o.arms.forEach(({site,d},j)=>{
    c.save();c.translate(28,19+j*32);
    path([-27,-13,20,-13,27,-6,27,13,-21,13,-27,6],ink,c);
    rect(-24,-12,43,1,amber,c);rect(-20,11,45,1,grey,c);
    if(lit){
      if(site.mapId)sealOf(site,-12,0,1,c);
      else label(site.kind==="lift"?"Л":"С",-12,0,15,ice,"center","",c);
      c.translate(12,0);
      c.rotate(Math.atan2(Math.trunc(d/N),d%N)-heading*Math.PI/4);
      path([0,-10,9,1,3,0,3,9,-3,9,-3,0,-9,1],amber,c);
    }else label("?",0,0,15,grey,"center","",c);
    c.restore();
  });
  return cache[key]=img;
}
