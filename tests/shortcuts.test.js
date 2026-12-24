import test from "node:test";
import assert from "node:assert/strict";
import { N, center } from "../src/features/world/grid.js";
import { cuts } from "../src/generation/world/shortcuts.js";

test("Controls face the long side of a detour and cannot breach shelters",()=>{
  const walls=new Uint8Array(N*N).fill(2), zone=new Uint8Array(N*N).fill(1);
  const a=12*N+12,b=a+8;
  const B={sites:[center(a)],nodes:[center(a),center(b)],room:[],deck:[],ramp:[]};
  for(let i=0;i<=8;i++){
    walls[a+N*i]=walls[b+N*i]=walls[a+8*N+i]=0;
    if(i!==4)walls[a+i]=0;
  }
  const [cut]=cuts(B,walls,zone);
  assert.equal(cut.distance,24);
  assert.equal(cut.n,b-3);
  assert.equal(walls[a+4],2);
  B.room[a+4]=1;
  assert.deepEqual(cuts(B,walls,zone),[]);
});
