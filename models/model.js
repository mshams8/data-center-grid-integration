'use strict';
const q=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const {n,base,alt,probe,units,dt,end}=cfg, fmt=v=>Number(v.toFixed(3)).toString();
function sample(t,[a,b,c]){
 if(n===44){
  const e=(c-10)/10,u=Math.min(e,b*Math.max(0,Math.min(t,a))/3240),
  r=Math.min(u,10*Math.max(0,t-a)/4000),p=t>=0&&t<a&&b*t/3240<e?b:t>=a&&r<u?-10:0;
  return [100-p,100,c-10*(u-r),p,e-u+r];
 }
 const v=t>=0&&t<b?a:1;
 if(n===41){
  const f=w=>a<.5&&b>=50&&t>=50?.5+.5*Math.min(1,Math.max(0,(t-b-w)/400)):1;
  const P=k=>80*Math.min(1.2*v,1)*k+20*v*v,x=f(100),y=f(b>=300?c:100);
  return [P(x),P(y),v,100*x,100*y];
 }
 if(n===42){
  const p=Math.min(80,80*v*c),dc=Math.sqrt(1e6-2000*(80-Math.min(80,80*a*c))*Math.max(0,Math.min(2,t,b)));
  return [p+20,80,v,p,t>=2?80-p:0,dc,t>=0&&t<2?80-p:0];
 }
 if(n===43)return [c*v*v,c*v,v,100*v,100];
 const iq=(Math.sqrt(.96)-v)*4,i=Math.hypot(.8,iq),s=Math.min(1,c/i),l=Math.max(-c,Math.min(iq,c));
 let A=v*.8*s,B=v*Math.min(.8,Math.sqrt(Math.max(0,c*c-l*l)));
 const df=p=>3*(.8-p)*(1-Math.exp(-Math.max(0,Math.min(t,b))/100))*Math.exp(-Math.max(0,t-b)/100);
 // At clearance the input step ends. The filter state remains continuous.
 const dip=t>=b?sample(b-1e-6,[a,b,c]):null;
 return [100*A,100*B,i,iq*s,l,df(dip?dip[0]/100:A),df(dip?dip[1]/100:B)];
}
let inputs=base.slice(),t=-50,view='blocks',playing=false,frame,prev,elapsed=0;
const start=-50, seek=q('#seek'),play=q('#play'),maxY=n===44?120:n===43?100:n===45?100:110;
const ratio=()=> (t-start)/(end-start);
const targets=$$('input[data-i]');
function calc(){
 let [a,b,c]=inputs,[p,r,v,x,y,z,h]=sample(t,inputs),on=t>=0&&t<(n===44?a:b);
 const unit=(x,u=' MW')=>fmt(x)+u,pu=x=>unit(x,' pu'),pct=x=>unit(x,'%'),m=x=>unit(x),Q=x=>unit(x,' MVAr');
 let status=t<0?'Before event':on?'Voltage dip':'Voltage restored',active=0,vals,paths;
 if(n===41){
   const tr=a<.5&&t>=50,long=a<.5&&Math.min(t,b)>=300,w=long?c:100;
   active=!tr?0:on?1:t<b+w?2:y<100?3:4;
   status=tr?on?(long?'Long wait selected':'Half the input ceased'):t<b+w?'Two-zone wait':y<100?'Two-zone ramp':'Return complete':on?'Checking threshold':t<0?status:'No cessation';
   vals=[pu(v),a<.5?unit(Math.max(0,Math.min(t,b)),' ms'):'Inactive',tr?'100 / '+w+' ms':'Idle',pct(x)+' / '+pct(y),fmt(p)+' / '+m(r)];
   paths=[pu(v),m(r-20*v*v),'80 MW load',m(20*v*v),m(80-r+20*v*v)];
 }else if(n===42){
   const gap=80-x;
   active=gap>0?t<2?2:3:on?1:4;
   if(gap>1e-8)status=t<2?'Capacitor supplies '+m(gap):'Battery supplies '+m(y);
   else if(!on&&t>=b)status='Voltage restored · recharge deferred';
   vals=[pu(v),m(x),unit(z,' V'),m(y),m(r)];paths=[m(p),m(x),m(r),m(y),'20 MW'];
 }else if(n===43){
   active=on?3:0;vals=[pu(v),pct(x),pct(y),Q(p),Q(r)];
   paths=[pu(v),Q(p),Q(r),Q(r-p),Q(c)];
 }else if(n===44){
   status=t<0?'Before dispatch':x>0?'Discharging':x<0?'Recharging':t<a?'Reserve floor reached':y<(c-10)/10-1e-8?'Waiting':'Charge restored';
   active=x>0?3:x<0?4:t<a&&t>=0?2:0;
   vals=[m(on?b:0),unit(y,' MWh'),y>1e-8?'Available':'At floor',m(x),m(p)];paths=[m(p),m(r),m(x),pct(v),unit(y,' MWh')];
 }else{
   active=v>c?1:0;if(v>c)status='Current limit active';else if(t>=b&&Math.max(z,h)>.0005)status='Voltage restored · commands decay';
   vals=[pu(v),pu(x),pu(y),unit(z,' Hz'),unit(h,' Hz')];
   paths=[pu(on?a:1),m(p),m(r),'0.25 pu',pu(c)];
 }
 return {status,active,vals,paths};
}
function diagram(){
 const box=q('#diagram');
 if(view==='blocks'){
 const split=n===43||n===45;
 box.innerHTML='<div class="flow '+(split?'fork':'')+'">'+cfg.blocks.map((l,i)=>'<div class="block"><small>'+l+'</small><b id="b'+i+'"></b></div>').join('')+'</div>';
 }else{
 const narrow=box.clientWidth<580, w=narrow?320:760,H=narrow?294:203;
 const nodes=narrow?[[80,34],[80,135],[80,244],[240,135],[240,244]]:[[92,51],[371,51],[657,51],[371,156],[657,156]];
 
 const route={41:[0,1,2,3,4],42:[0,1,2,3,4],43:[0,1,3,2,4],44:[0,1,2,3,4],45:[0,1,3,2,4]}[n];
 let path='';
 const rw=narrow?72:88;
 function line(i,j,d){path+='<path class="wire w'+i+j+'" d="'+d+'" marker-end="url(#arrow)"/>'}
 if(n===41||n===42){
 if(narrow){
 line(0,1,'M80 63V103');line(1,2,'M80 164V212');line(0,n===42?4:3,n===42?'M80 82H318V190H240V213':'M80 82H240V103');
 if(n===42)line(3,1,'M190 164V178H83');else line(4,2,'M168 244H155');
 }else{
 line(0,1,'M180 51H280');line(1,2,'M459 51H566');line(0,n===42?4:3,n===42?'M231 51V196H657V188':'M231 51V156H280');
 if(n===42)line(3,1,'M404 127V102H510V54');else line(4,2,'M657 127V83');
 }
 }else if(n===44){
 line(0,1,narrow?'M80 63V103':'M180 51H280');
 line(2,1,narrow?'M80 215V167':'M569 51H462');
 line(1,2,narrow?'M80 164V212':'M459 51H566');
 }else{
 line(1,0,narrow?'M80 106V66':'M283 51H183');line(2,0,narrow?'M240 106V34H155':'M283 156H92V83');
 }
 box.innerHTML='<svg viewBox="0 0 '+w+' '+H+'" role="img" aria-label="Illustrative single line. '+cfg.paths.join(', ')+'"><defs><marker id="arrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0 L5 2.5 L0 5Z" fill="#087668"/></marker></defs>'+path+route.map((j,i)=>{
  const [X,Y]=nodes[i],note=n>=43&&j>=3;
  return '<g transform="translate('+X+' '+Y+')"><rect x="-'+rw+'" y="-28" width="'+2*rw+'" height="56" rx="6" fill="'+(note?'#f2f0e9':'#edf8f4')+'" stroke="'+(note?'#bbbab4':'#26746a')+'"/><text y="-6">'+cfg.paths[j]+'</text><text id="b'+j+'" class="num" y="16"></text></g>';
 }).join('')+'</svg>';
 }
 q('#caption').textContent=(view==='blocks'?{
 41:'Single wait / two zones. Both rules use the same voltage input.',42:'The battery supplies the shortfall after the capacitor bridges 2 ms.',43:'Two alternative branches fed by the same bus voltage. Currents are percentages of rated current.',44:'Positive battery MW denotes discharge. Charging reverses the power flow.',45:'A scales both currents. B assigns reactive current first. Both Δf commands use the same dynamics without angle feedback.'}:{
 41:'Two-zone path. The UPS supplies the difference between grid-fed UPS input and IT demand.',42:'Cooling branches upstream of the UPS. The capacitor is part of the DC link.',43:'Compare alternatives at one bus. Do not add their MVAr.',44:'Follow the battery arrow during discharge and recharge.',45:'Alternative sources at a common test voltage. Only one is applied at a time.'})[n];
 paint();
}
function chart(){
 const W=Math.max(286,q('#plot').clientWidth),H=200,l=39,r=W-14,X=i=>l+(r-l)*(i-start)/(end-start),Y=p=>162-p/maxY*144;
 let svg='<svg viewBox="0 0 '+W+' 200" role="img" aria-label="Time traces. Read the two values above the chart with the time slider.">';
 for(let j=0;j<=2;j++){
 let y=Y(j*maxY/2);
 svg+='<path stroke="#c1d5d1" d="M'+l+' '+y+'H'+r+'"/><text x="17" y="'+(y+4)+'">'+j*maxY/2+'</text>'
 }
 svg+='<rect x="'+X(0)+'" y="10" width="'+(X(n===44?inputs[0]:inputs[1])-X(0))+'" height="152" fill="#edd5aa" opacity=".36"/>';
 for(let i=0;i<2;i++){
 let prevY;
 let path='';
 for(let k=start;k<=end;k+=dt){
  const v=Y(sample(k,inputs)[i]);
  path+=k===start?'M'+l+' '+v:'H'+X(k).toFixed(2)+'V'+v.toFixed(2);
 }
 svg+='<path d="'+path+'" fill="none" stroke="'+(i?'#ab4a19':'#006758')+'" stroke-width="'+(i?2.5:3.4)+'" '+(i?'stroke-dasharray="7 5"':'')+'/>';
 }
 for(let i=0;i<=4;i++)svg+='<text x="'+Math.min(W-23,X(i*end/4))+'" y="185">'+i*end/4+'</text>';
 q('#plot').innerHTML=svg+'<g id="clock"><path d="M0 7V165" stroke="#12303b" stroke-width="1.6"/><circle r="4" fill="#006758"/><circle r="4" fill="#ab4a19"/></g></svg>';
}
function paint(){
 const {vals,paths,status,active}=calc(), v=sample(t,inputs);
 q('#now').textContent=t+' '+units;q('#state').textContent=status;seek.value=t;
 const readout=t+' '+units+' from onset. '+status+'. '+cfg.names.slice(0,2).map((name,i)=>name+' '+fmt(v[i])).join('. ');
 if(!playing)seek.setAttribute('aria-valuetext',readout);
 q('#phase').textContent=n===41&&t>=inputs[1]?(t-inputs[1])+' ms after clearance':n===42?'Capacitor '+fmt(v[6])+' MW  ·  Battery '+fmt(v[4])+' MW':n===44?'Stored charge '+fmt(v[2])+'%':n===43?'Current in % of rating · SVC '+fmt(v[3])+'%  /  STATCOM '+fmt(v[4])+'%':n===45?'Active power exported on a 100 MVA base':'Time measured from dip onset';
 if(view==='wire')q('#diagram svg').setAttribute('aria-label',cfg.paths.map((a,i)=>a+' '+paths[i]).join('. '));
 q('#clock').setAttribute('transform','translate('+(39+ratio()*(Math.max(286,q('#plot').clientWidth)-53))+',0)');
 for(let i=0;i<2;i++){q('#v'+i).textContent=fmt(v[i]);q('#clock').children[i+1].setAttribute('cy',162-v[i]/maxY*144)}
 (view==='blocks'?vals:paths).forEach((val,i)=>{const b=q('#b'+i);b.textContent=val;if(view==='blocks')b.parentElement.classList.toggle('hot',i===active||(n===45&&active===1&&i===2)||(n===43&&active===3&&i===4))});
 if(view==='wire'){
 if(n===44){q('.w21').style.display=v[3]>0?'':'none';q('.w12').style.display=v[3]<0?'':'none'}
 if(n===41)q('.w42').style.visibility=v[1]-20*v[2]*v[2]<79.999?'visible':'hidden';if(n===42)q('.w31').style.visibility=v[4]>1e-8?'visible':'hidden';
 }
}
function stop(){document.body.classList.remove('run');cancelAnimationFrame(frame);playing=false;play.textContent='▶ Play';if(q('#clock'))paint()}
let restartOnPlay=false;
function jump(x){restartOnPlay=false;stop();t=Math.max(start,Math.min(end,x));paint()}
function tick(now){
 if(!playing)return; elapsed+=(now-prev)*Number(q('#speed').value)*(end-start)/12000;prev=now;
 if(elapsed>=dt){t=Math.min(end,t+Math.floor(elapsed/dt)*dt);elapsed%=dt;paint()}
 if(t>=end)stop();else frame=requestAnimationFrame(tick)
}
play.onclick=()=>{if(playing)return stop();if(t>=end||restartOnPlay)t=start;restartOnPlay=false;seek.removeAttribute('aria-valuetext');playing=true;document.body.classList.add('run');prev=performance.now();elapsed=0;play.textContent='Ⅱ Pause';frame=requestAnimationFrame(tick)};
seek.min=start;seek.max=end;seek.step=dt;seek.oninput=()=>jump(+seek.value);
q('#restart').onclick=()=>{jump(start);play.click()};
q('#back').onclick=()=>jump(t-dt);q('#next').onclick=()=>jump(t+dt);
q('#blocks').onclick=q('#wire').onclick=e=>{view=e.currentTarget.id; for(let id of ['blocks','wire'])q('#'+id).setAttribute('aria-pressed',id===view); diagram()};
function refresh(){
 inputs=targets.map(el=>Number(el.value));targets.forEach((el,i)=>el.nextElementSibling.textContent=fmt(inputs[i]));
 const match=p=>p.every((x,i)=>x===inputs[i]);
 q('#case').textContent=match(base)?'Base case':match(alt)?'Variant':'Custom settings';
 if(!match(base)){
  q('#feedback').textContent='';q('#jumpLink').hidden=true;
  $$('.choices button').forEach(x=>x.setAttribute('aria-pressed','false'));
 }
 chart();jump(t);
 let [a,b,c]=inputs, times=({41:[0,50,...(b>=300&&a<.5?[300,b+c]:[]),b,b+100,b+300],42:[0,1,2,b-1,b],43:[0,b-5,b],44:[0,...((c-10)*324/b<=a?[Math.ceil((c-10)*324/b)]:[]),a,a+1,Math.ceil(a+Math.min((c-10)*.1,b*a/3240)*400)],45:[0,100,b,b+100]})[n];
 q('#marks').replaceChildren();for(const i of [...new Set(times)].sort((a,b)=>a-b).filter(i=>i<=end)){
  const btn=document.createElement('button');btn.textContent=n===41&&i===b+300?'Clear +300 ms':i+' '+units;btn.onclick=()=>jump(i);q('#marks').append(btn);
 }
}
function preset(p){targets.forEach((el,i)=>el.value=p[i]);refresh();jump(n===41?p[1]+300:probe);restartOnPlay=true;play.textContent='▶ Play from start'}
targets.forEach(el=>el.oninput=refresh);
q('#base').onclick=()=>preset(base);q('#alt').onclick=()=>preset(alt);
$$('.choices button').forEach((el,i)=>el.onclick=()=>{
 $$('.choices button').forEach(x=>x.setAttribute('aria-pressed',x===el));
 q('#jumpLink').hidden=false;q('#feedback').textContent='Base case · '+(i===cfg.correct?'Correct. ':'Check the base case again. ')+cfg.why;
 preset(base);
});
q('#save').onclick=()=>{
 let csv=['Time ('+units+'),'+cfg.names.join(',')];
 for(let k=start;k<=end;k+=dt)csv.push([k,...sample(k,inputs)].join(','));
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv.join('\n')],{type:'text/csv'}));a.download='lab-'+n+'-'+inputs.join('-')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
chart();diagram();refresh();window.addEventListener('resize',()=>{chart();diagram()});document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
