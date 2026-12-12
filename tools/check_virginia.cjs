// Run with node tools/check_virginia.cjs. No dependencies or network access.
'use strict';
const assert=require('node:assert/strict');
const {simulate}=require('../assets/virginia.js');
const base={low:.55,high:1.09,ramp:60,delay:5,h:4};
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, a+' vs '+b);
const sample=(r,t)=>r.series.find(v=>v.t===t);
const ref=simulate(base);
close(sample(ref,2).p,200);
close(sample(ref,2.1).v,1);
close(sample(ref,7).p,100+500/60);
close(sample(ref,8).v,1);
close(sample(ref,302).p,200);
close(sample(ref,332).p,250);
close(sample(ref,1207).p,300);
close(sample(ref,1267).p,400);
close(sample(simulate({...base,delay:10}),600).p,200);
close(simulate({...base,high:1.10}).minP,200);
close(simulate({...base,low:.50}).minP,300);
const noTrip=simulate({...base,low:.50,high:1.10});
close(noTrip.minP,400);close(noTrip.maxF,60);close(noTrip.minF,60);
assert.ok(simulate({...base,h:8}).maxF<simulate({...base,h:2}).maxF);
let range=[60,60],count=0;
for(const h of [2,3,4,5,6,7,8])for(const ramp of [10,60,180])for(const delay of [1,19])for(const low of [.40,.8])for(const high of [1.04,1.16]){
 const r=simulate({h,ramp,delay,low,high});
 range=[Math.min(range[0],r.minF),Math.max(range[1],r.maxF)];
 assert.ok(r.minF>59.88&&r.maxF<60.12, JSON.stringify({h,ramp,delay,low,high,range}));
 for(const point of r.series){
  assert.ok(point.p>=100&&point.p<=400&&point.loads.every(mw=>mw>=0&&mw<=100));
  close(point.p+point.loads.reduce((s,n)=>s+100-n,0),400);
 }
 close(r.series.at(-1).p,400);count++;
}
console.log({count,range});
