import { art } from "./drawing.js";

export const pilgrims=[-1,1].map(s=>art(36,60,(b,p,k,m)=>{
  const glint="#78c2d1",dark="#354256";
  m(side=>{
    const foot=side*s===1?2:9;
    p([13,34,18,38,foot+5,57,foot,56],dark);
    p([18,0,9,7,10,14,4,19,1,39,7,33,3,49,11,45,17,51,19,19],dark);
    p([18,0,9,7,10,14,4,19,2,34,7,20,13,16,11,8],glint);
    b(5,24,2,11,glint);
    b(foot,55,5,2,glint);
  });
  k(10,15,17,23,dark,glint);
  b(13,17,2,17,glint);

},6));
