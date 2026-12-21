import { art } from "../art/drawing.js";
import { windBands } from "../engine/wind.js";
import { N,center } from "../engine/grid.js";
import { worldState as w } from "../state/world.js";
import { playState } from "../state/play.js";
import { cuts } from "./shortcuts.js";
import { junctions } from "./junctions.js";

const consoleArt=[false,true].map(on=>art(44,76,(b,p,k,m)=>{
  const light=on?"#93b28a":"#f8ae42";
  k(3,68,38,8,"#584941");k(10,30,24,40,"#354256");
  m(()=>{
    for(let j=0;j<4;j++)k(5+j,42+j*6,11,6,"#584941");
    p([0,24,10,3,18,0,22,10,13,35,3,43],"#8d7158");
  });
  k(5,9,34,32,"#382e30");k(9,12,26,23,"#0a0b10");
  p([22,14,30,23,22,32,14,23],light);
  b(20,19,4,8,"#0a0b10");b(20,48,4,13,light);
}));
const actions=["ОТКРЫТЬ ВОРОТА","ОПУСТИТЬ МОСТ","РАЗОБРАТЬ ЗАВАЛ","ВКЛЮЧИТЬ ВЕНТИЛЯЦИЮ","ЗАПИТАТЬ УКАЗАТЕЛИ","ЗАПИТАТЬ ЛИФТ"];
function panel(n,action,cut){
  return {...center(n),kind:"switch",action,cut,name:actions[action],art:consoleArt[0],size:0.93};
}
export function placeMachinery(B,world,z){
  const switches=cuts(B,world.walls,world.zone).map((cut,i)=>{
    const action=i%3;
    for(let n=cut.a;n<=cut.b;n+=cut.d)if(world.walls[n])world.walls[n]=[13,10,7][action];
    return panel(cut.n,action,cut);
  });
  for(const [j,o] of B.courts.entries()){
    if(j===2 && z!==1)continue;
    switches.push(panel(Math.floor(o.x)+Math.floor(o.y)*N+2*N+1,3+j));
  }
  world.objects.push(...switches);
}
export function activate(o) {
  o.used=true;o.art=consoleArt[1];
  const B=w.arch;
  if(o.cut){
    const {a,b,d}=o.cut;
    for(let n=a;n<=b;n+=d){
      w.walls[n]=0;
      w.ground[n]=o.action===1?20:11;
    }
    w.nav=null;w.navAge=0;
    const posts=junctions(B,w.walls,w.zone,B.nodes);
    for(let i=w.objects.length-1;i>=0;i--)if(w.objects[i].kind==="post")w.objects.splice(i,1);
    w.objects.push(...posts);
  } else if(o.action===3){
    w.wind.fill(0);B.exposed.fill(0);
    B.windBands=windBands(w.wind,w.walls,N);
  } else if(o.action===4){
    B.powered=true;
  } else playState.run.relay.powered=true;
  w.layers[w.level].plan=null;
  return ["ВОРОТА ОТКРЫТЫ","МОСТ ОПУЩЕН","ПРОХОД ОТКРЫТ","ВЕТЕР НА ЭТАЖЕ СТИХ","УКАЗАТЕЛИ В СЕТИ","ПИТАНИЕ ЛИФТА ВОССТАНОВЛЕНО"][o.action];
}
