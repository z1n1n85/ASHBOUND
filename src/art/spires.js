import { art } from "./drawing.js";
import { sealOf } from "./seals.js";
import { amber, ice, ink, grey } from "../engine/draw.js";
import { clients } from "../data/freight.js";

// A separate silhouette for each name, sharing the same weathered metal palette.
function spire(site) {
  const index=clients.indexOf(site.name);
  return art(96,208,(b,p,k,m,c)=>{
    const dark="#201e25",iron="#354256";
    m(()=>{
      p([5,208,19,171,29,101,46,74,48,208],ink);
      p([11,208,22,171,32,104,39,95,28,185,24,208],iron);
      for(let j=0;j<7;j++)b(24-j,147+j*8,23,3,dark);
      b(29,114,2,47,amber);
    });
    k(30,79,36,132,dark,grey);
    sealOf(site,48,106,3,c);
    for(let i=0;i<3;i++)k(35+i*10,138,7,67,iron,grey);
    const kind=index%6;
    if(kind===3 || kind===1){
      for(const r of [36,29,21]){
        c.beginPath();c.ellipse(48,52,r,kind===3?r:r*.66,0,0,Math.PI*2);
        c.strokeStyle=ink;c.lineWidth=7;c.stroke();
        c.strokeStyle=amber;c.lineWidth=2;c.stroke();
      }
      if(kind===1)p([48,77,26,48,32,36,48,43,64,36,70,48],amber);
      else b(44,11,8,79,ice);
    }else if(kind===0 || kind===2){
      p([5,37,48,kind===0?79:53,91,37,65,84,31,84],iron);
      for(let j=0;j<3;j++)b(18+j*8,51+j*8,60-j*16,3,amber);
      b(45,0,6,74,ice);
    }else{
      for(let j=-1;j<=1;j++){
        const x=48+24*j,y=15+Math.abs(j)*22;
        k(x-9,y,18,96-y,iron,grey);
        if(kind===4)p([x-15,y+9,x,y-14,x+15,y+9],amber);
        else k(x-11,y-6,22,18,dark,amber);
        b(x-2,y+14,4,36,ice);
      }
    }
    for(let j=0;j<=Math.floor(index/6);j++){
      const y=76+j*9;
      p([1,y-9,48,y,95,y-9,74,y+4,22,y+4],dark);
      b(21,y,54,2,amber);
    }
    if(site.name==="Кузня")for(let j of [16,39,62])k(j,9+j%15,15,67,iron,amber);
  },13);
}

// Only replace sky pixels. The crypt keeps its solid ceiling.
export function skyline(sites,p,dx,dy,F,hor,eye,width){
  const spans=[];
  for(const s of sites){
    if(!s.mapId)continue;
    const x=s.x-p.x,y=s.y-p.y,d=x*dx+y*dy;
    if(d<3 || d>85)continue;
    const k=F/d,mid=width/2+(y*dx-x*dy)*k;
    if(mid+3*k<0||mid-3*k>width)continue;
    if(!s.spire){
      const ctx=spire(s).getContext("2d");
      s.spire=new Uint32Array(ctx.getImageData(0,0,96,208).data.buffer);
    }
    spans.push({pixels:s.spire,d,mid,k,base:hor+k*(eye-1.3)});
  }
  return spans.sort((a,b)=>b.d-a.d);
}
