/* Teaching calculations use local controls only. Edited Python runs in a disposable worker. */
"use strict";
(() => {
 const {sin,cos,sqrt,hypot,PI,abs,max,min}=Math,T=PI*2;
 function solve(id,c){
 if(id>=13)return extraSolve(id,c);
  if(id===10){
   const sum=n=>{let x=0,y=0;for(let i=0;i<c.groups;i++){const z=i*n*T*c.shift/360;x+=cos(z);y+=sin(z)}return hypot(x,y)};
   const a=c.peak*sum(1),b=c.peak*c.third/100*sum(3);
   return {fundamental_Hz:c.tone,third_Hz:3*c.tone,fundamental_MW:a,third_MW:b,rms_MW:hypot(a,b)/sqrt(2)};
  }
  if(id===11){
   const w=T*c.tone,n=T*c.natural,q=w/n,x=w*c.response/1000;
   const residual=c.buffer?x/hypot(1,x):1,g=1/hypot(1-q*q,2*q*c.damping/100),t=.02*g*residual;
   return {residual_pct:100*residual,gain:g,shaft_torque_pu:t,generator_rpm_peak:1800*t*w/(3*n*n)};
  }
  const a=c.peak,s=a*(1-c.shape/100),r=c.tone/c.band,d=hypot(1,r);
  const residual=v=>hypot(max(0,v-c.limit),v*r)/d,P=min(c.limit,s)/d;
  return {software_MW:s,storage_MW:residual(a),both_MW:residual(s),battery_peak_MW:P,swing_kWh:1000*P/(3600*PI*c.tone),extra_minutes:c.shape ? .6*c.overhead : 0};
 }
 const f=(v,n=2)=>Number(v.toFixed(n)).toLocaleString('en-US',{maximumFractionDigits:n});
 const sea='#74edd1',sky='#a7cbff',gold='#ffd37c',pale='#f0f7ff',dim='#b7cdd6',edge='#426273';
 const label=(x,y,s,col=pale,size=18,anchor='start')=>'<text x="'+x+'" y="'+y+'" fill="'+col+'" font-size="'+size+'" text-anchor="'+anchor+'">'+s+'</text>';
 const line=(x,y,X,Y,col=edge,w=1.5)=>'<path stroke="'+col+'" stroke-width="'+w+'" d="M'+x+' '+y+'L'+X+' '+Y+'"/>';
 const dot=(x,y,col=sea,r=5)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>';
 const curve=(N,fn,col,w=3)=>'<polyline stroke-dasharray="'+(col===gold?'9 5':'none')+'" points="'+Array.from({length:N+1},(_,i)=>fn(i/N).join(',')).join(' ')+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
 function render(id,c,r,u){
 if(id>=13)return extraRender(id,c,r,u);
  let g='',stats,note,stamp,desc;
  if(id===10){
   const freq=c.tone,angle=c.shift*T/360,scale=c.peak*c.groups,full=scale*(1+c.third/100);
   const y=t=>{let sum=0;for(let j=0;j<c.groups;j++){const a=t*T*2-j*angle;sum+=c.peak*(sin(a)+c.third/100*sin(3*a))}return 114-61*sum/full};
   g+=label(17,28,'Campus swing · MW',pale,19)+label(537,28,'±'+f(full)+' scale',dim,17,'end');
   g+=[0,.25,.5,.75,1].map(t=>label(22+514*t,201,f(2*t/freq,3)+' s',dim,15,t===0?'start':t===1?'end':'middle')).join('');
   g+=line(22,114,536,114)+curve(260,t=>[22+514*t,y(t)],sea)+line(22+514*u,42,22+514*u,182,dim,1)+dot(22+514*u,y(u),gold);
   g+=line(18,215,540,215);
   [[r.fundamental_MW,freq,sea],[r.third_MW,3*freq,gold]].forEach(([v,h,k],i)=>{let Y=245+i*38;g+=label(18,Y+5,h+' Hz',k)+line(114,Y,394,Y,edge,12)+line(114,Y,114+280*v/scale,Y,k,12)+label(538,Y+6,f(v)+' MW',k,18,'end')});
   stats=[['Fundamental',f(r.fundamental_MW)+' MW'],['Third harmonic',f(r.third_MW)+' MW'],['Combined RMS',f(r.rms_MW)+' MW']];
   desc='Two cycles of the summed load change. Bars show peak MW at '+freq+' and '+3*freq+' Hz.';
   note=r.rms_MW<1e-9?'Both modeled components cancel. Check what changes when job timing drifts.':r.fundamental_MW<1e-9?'The fundamental cancels, yet '+f(r.third_MW)+' MW remains at '+3*freq+' Hz. A single-frequency check would miss it.':'Changing the spacing rotates the third harmonic three times as far as the fundamental. Compare both bars at the meter.';
   stamp=f(2*u/freq,3)+' s';
  }else if(id===11){
   const off=h=>solve(11,{...c,buffer:0,tone:h}).shaft_torque_pu;
   const on=h=>solve(11,{...c,buffer:1,tone:h}).shaft_torque_pu;
   const scale=.02/(2*c.damping/100)*1.06;
   const x=h=>62+466*(h-5)/40,y=v=>223-v*159/scale,chosen=c.buffer?on:off;
   g=label(16,26,'Shaft torque · pu peak')+label(540,26,'Mode '+c.natural+' Hz',dim,17,'end')+label(18,53,'Unbuffered',gold,17)+label(166,53,'With battery',sea,17);
   g+=[0,.5,1].map(v=>label(55,y(v*scale)+4,f(v*scale,3),dim,14,'end')+line(x(5),y(v*scale),528,y(v*scale),edge,1)).join('')+line(x(c.natural),63,x(c.natural),223,dim,1)+line(x(c.tone),63,x(c.tone),223,sky,2);
   [off,on].forEach((fn,i)=>g+=curve(480,t=>[x(5+40*t),y(fn(5+40*t))],i?sea:gold,i===c.buffer?3.6:2));
   const h=5+40*u;
   g+=dot(x(c.tone),y(r.shaft_torque_pu),sky,6)+dot(x(h),y(chosen(h)),pale,4);
   [5,15,25,35,45].forEach(n=>g+=label(x(n),248,n,dim,16,'middle'));
   g+=label(18,278,'Selected '+c.tone+' Hz',sky,17)+label(539,278,'Sweep '+f(h,1)+' Hz',pale,17,'end')+label(18,302,'Scale 0 to '+f(scale,3)+' pu',dim,16)+label(539,302,f(chosen(h),4)+' pu',pale,17,'end');
   stats=[['Forcing left',f(r.residual_pct,1)+'%'],['Shaft torque',f(r.shaft_torque_pu,4)+' pu'],['Speed peak',f(r.generator_rpm_peak,3)+' rpm']];
   note='At '+c.tone+' Hz the mechanical gain is '+f(r.gain)+'×. '+(c.buffer?'The battery reduces the forcing by '+f(100-r.residual_pct,1)+'%.':'The full disturbance reaches the mode.')+' The blue marker is your setting. The white marker sweeps frequency.';
   desc='Peak elastic shaft torque versus forcing frequency at fixed damping. Compare both curves at the blue marker.';
   stamp=f(h,1)+' Hz';
  }else{
   const ratio=c.tone/c.band,theta=Math.atan(ratio),X=t=>22+514*t;
   const raw=t=>sin(2*T*t),res=t=>(r.software_MW*raw(t)-r.battery_peak_MW*sin(2*T*t-theta))/c.peak;
   g=label(18,26,'Original swing',gold,18)+label(540,26,'After both controls',sea,18,'end')+line(22,94,536,94)+curve(214,t=>[X(t),94-48*raw(t)],gold,2)+curve(214,t=>[X(t),94-48*res(t)],sea,3)+line(X(u),38,X(u),149,pale,1)+dot(X(u),94-48*res(u));
   g+=[0,.25,.5,.75,1].map(t=>label(X(t),170,f(2*t/c.tone,3)+' s',dim,15,t===0?'start':t===1?'end':'middle')).join('');
   [['Original',c.peak,gold],['Software',r.software_MW,sky],['Storage',r.storage_MW,sky],['Both',r.both_MW,sea]].forEach(([name,m,k],i)=>{const Y=196+i*32;g+=label(18,Y+6,name,k)+line(131,Y,399,Y,edge,10)+line(131,Y,131+268*m/c.peak,Y,k,10)+label(539,Y+6,f(m)+' MW',k,18,'end')});
   stats=[['Grid peak swing',f(r.both_MW)+' MW'],['Energy swing',f(r.swing_kWh,3)+' kWh'],['Job delay',f(r.extra_minutes)+' min']];
   desc='Two cycles before and after both controls. Four bars compare peak oscillation amplitude in MW.';
   note='With both controls the battery supplies a peak of '+f(r.battery_peak_MW)+' MW. '+(c.limit>=r.software_MW?'The MW command already covers the shaped swing. Try changing bandwidth.':'The storage command is capped. Raise its MW limit, then test the bandwidth.')+' The delay is an input assumption.';
   stamp=f(2*u/c.tone,3)+' s';
  }
  return {g,stats,note,stamp,desc};
 }
 function measure(c,b){
   const start=b?20:60,zone=b&&c.zones===2,delay=c.wait+(zone?700:0),len=c.ramp+(zone?600:0);
   const at=(t,d,l)=>start+(100-start)*max(0,min(1,(t-d)/l));
   const pred=t=>at(t,delay,len),ref=t=>at(t,b?900:200,b?1400:800),data=c[b?'B':'A'];
   const pts=Array.from({length:41},(_,i)=>data?data[i]:ref(i*100));
   return {pred,pts,err:sqrt(pts.reduce((s,v,i)=>s+(pred(i*100)-v)**2,0)/41)}
 }
 function extraSolve(id,c){
  if(id===13){
   let peak=0,held=-1;
   for(let i=0;i<c.count;i++){let n=0;for(let j=0;j<=i;j++)if(c.voltage<.8&&(i-j)*c.spacing<=c.window)n++;peak=max(peak,n);if(n>=c.threshold&&held<0)held=i*c.spacing}
   return {peak_count:peak,latched:+(held>=0),first_latch_s:held,final_grid_MW:held>=0?0:100}
  }
  if(id===14){
   const {voltage:v,power:p,route:k,duration:d}=c,limit=v>1.2?0:v>1.1?1000:v>=.9?-1:v>=.8?2000:v>=.5?500:v>=.35?250:150;
   const floor=k!==1?0:v>=.9?100:v>=.5?v*100:0,deadline=k===1?2000:500,t=p>=90?0:c.wait+c.ramp*(90-p)/(100-p);
   const scope=k===3?v<.9:(limit<0||d<=limit)&&v!==.8&&v!==1.2&&!(v>1.1&&d===1000)&&(k!==2||v<.8&&p<100);
   const amps=p/(100*v),cap=k!==3&&v<.9?(d<=500?1.5:1):-1;
   return {current_pu:amps,current_cap_pu:cap,window_ms:k===3?-1:limit,power_floor_pct:floor,to_90_ms:t,deadline_ms:deadline,status:scope?+((cap<0||amps<=cap+1e-7)&&p+1e-7>=floor&&t<=deadline+1e-7&&(k!==2||c.wait<=250)):-1}
  }
  return {predicted_B_at_1s_MW:c.test===2?measure(c,true).pred(1000):-1,reference_B_at_1s_MW:c.test===2?measure(c,true).pts[10]:-1,fit_RMSE_MW:measure(c,false).err,test_RMSE_MW:c.test===2?measure(c,true).err:-1,samples_per_test:41}
 }
 function extraRender(id,c,r,u){
  let g='',stats,note,stamp,desc;
  const L=(x,y,s,h=dim,z=16,a='start')=>label(x,y,s,h,z,a),R=(y,s,h=dim)=>L(536,y,s,h,17,'end');
  if(id===13){
   const end=(c.count-1)*c.spacing+max(c.spacing*.36,4),now=u*end,x=t=>52+454*t/end,events=Array.from({length:c.count},(_,j)=>j*c.spacing);
   const ns=events.filter(t=>c.voltage<.8&&t<=now&&now-t<=c.window).length;
   const held=r.latched&&now>=r.first_latch_s;g=L(18,28,'Rolling count',pale,19)+R(28,ns+' inside window',gold);
   g+='<rect x="'+x(max(0,now-c.window))+'" y="45" width="'+(x(now)-x(max(0,now-c.window)))+'" height="74" fill="#225266"/>';
   g+=line(32,92,530,92)+L(18,158,'Grid demand after each dip',pale,18)+R(158,'MW');
   let prev=100,px=32;
   for(const t of events){
    let Y=v=>258-.68*v,col=c.voltage>=.8?dim:t>now?edge:now-t<=c.window?gold:sky,next=r.latched&&t>=r.first_latch_s?0:100;
    g+=dot(x(t),92,col,7)+L(x(t),74,t+'s',col,15,'middle')+line(px,Y(prev),x(t),Y(prev),sea,3)+line(x(t),Y(prev),x(t),Y(next),sea,3)+dot(x(t),Y(next),sea,4);
    prev=next;px=x(t)
   }
   g+=[0,.25,.5,.75,1].map(v=>L(x(end*v),277,f(v*end,1)+' s',dim,14,'middle')).join('')+L(12,227,'50',dim,14)+line(px,258-.68*prev,532,258-.68*prev,sea,3)+L(9,196,'100',dim,14)+L(19,263,'0',dim,14)+line(x(now),43,x(now),270,pale,1.6)+L(18,298,held?'Latched · manual release required':c.voltage>=.8?'Dips above or at the counter threshold':'Automatic return available',held?gold:sea,17);
   stats=[['Highest count',r.peak_count],['Latch occurs',r.latched?r.first_latch_s+' s':'Never'],['Final grid draw',r.final_grid_MW+' MW']];
   desc='Dots show event starts. The shaded window counts qualifying dips. The lower trace shows grid MW immediately after each dip.';
   note=(r.latched?'Once latched, expiring events cannot release the transfer.':'The count never reaches the latch setting.')+' Brief battery intervals are omitted from the lower trace. A Python latch time of −1 means no latch.';
   stamp=f(now,1)+' s';
  }else if(id===14){
   let v=c.voltage,d=c.duration,k=c.route,lim=r.window_ms,deadline=r.deadline_ms,p=c.power;
   const end=d+max(2300,c.wait+c.ramp+180,deadline+180,lim+180),x=t=>58+463*t/end,y=v=>138-78*v,Y=p=>276-.88*p;
   const a=t=>t<d?p:p+(100-p)*max(0,min(1,(t-d-c.wait)/c.ramp));
   g=L(18,25,k===3?'Ireland · recovery only':k===2?'ERCOT · transfer':'ERCOT · direct',pale,17)+R(25,k===3?'Qualify fault first':lim<0?'Continuous duty':lim===0?'Outside Table A duty':'Minimum '+lim+' ms',gold);
   g+=line(58,y(1),521,y(1))+L(12,y(1)+4,'1 pu',dim,15)+line(58,y(v),x(d),y(v),sea,4)+line(x(d),y(v),x(d),y(1),sea,3)+line(x(d),y(1),521,y(1),sea,3);
   if(k!==3&&lim>0)g+=line(x(lim),40,x(lim),140,gold,2);
   g+=L(58,160,'Event '+f(v)+' pu · '+d+' ms',sky,16)+R(160,'Gray line = clearance',dim)+line(x(d),169,x(d),280,dim,1.5);
   g+=L(5,195,'100%',dim,14)+L(24,279,'0%',dim,14)+line(58,276,521,276)+line(58,Y(r.power_floor_pct),x(d),Y(r.power_floor_pct),gold,6);
   const recovery=k===3||v<.9;
   if(recovery)g+=line(x(d),Y(90),x(d+deadline),Y(90),gold,2)+line(x(d+deadline),180,x(d+deadline),276,gold,2);
   g+=curve(400,t=>[x(end*t),Y(a(end*t))],sea,3)+line(x(u*end),39,x(u*end),278,pale,1)+dot(x(u*end),Y(a(u*end)));
   g+=L(18,306,'Demand',sea,16)+R(306,recovery?'90% by +'+deadline+' ms':'Maintain demand throughout',gold);
   stats=[['During event',k===3?'Not scored':r.power_floor_pct?f(r.power_floor_pct)+'% floor':'Reduction allowed'],[recovery?'Return to 90%':'Demand',recovery?f(r.to_90_ms,1)+' ms':p+'%'],['Selected checks',r.status<0?'Review':r.status?'Met':'Missed']];
   note=r.status<0?'Outside this exercise’s duration or path, or on a clause boundary. Inspect the applicable text. A longer event still requires performance during the initial window.':r.current_cap_pu>0&&r.current_pu>r.current_cap_pu+1e-7?'The modeled current exceeds the allowed value. '+(d>500?'Overcurrent cannot persist throughout this event.':'Reduce the requested power or check an applicable transfer scheme.'):r.status?'These selected checks are met. Confirm equipment limits, protection and scope independently.':p+1e-7<r.power_floor_pct?'Demand falls below the required level during the event. Faster recovery alone cannot fix that.':k===2&&c.wait>250?'Return starts later than 250 ms. Test the initial delay and the 90% time separately.':'Demand reaches 90% too late. Shorten the delay or increase the return rate.';
   if(r.current_cap_pu>0)note='Estimated current '+f(r.current_pu,3)+' pu · flat-step limit '+f(r.current_cap_pu,2)+' pu. '+note;
   if(k===3)note+=' The Irish voltage curve and ramp agreement must be checked separately.';
   desc='Upper trace shows voltage and the minimum time marker. Lower trace shows demand with the floor, recovery target and deadline. The gray line marks clearance.';stamp=f(u*end,0)+' ms';
  }else{
   const b=c.test===2,h=measure(c,b),X=t=>60+t*117,Y=p=>258-1.87*p;
   g=L(18,27,b?'B · deeper dip · 0.40 pu':'A · fitting · 0.70 pu',pale,18)+R(27,c.A?'Imported reference':'Synthetic reference',sea);
   [0,50,100].forEach(n=>g+=L(45,Y(n)+5,n,dim,16,'end')+line(60,Y(n),528,Y(n)));
   g+=L(16,53,'MW',dim,15)+curve(40,s=>[X(4*s),Y(h.pts[Math.round(s*40)])],sea,3)+curve(160,s=>[X(4*s),Y(h.pred(4000*s))],gold,2.5);
   h.pts.forEach((v,i)=>{if(!(i%2))g+=dot(X(i/10),Y(v),sea,3)});
   const k=Math.round(u*40);g+=line(X(k/10),57,X(k/10),258,pale,1.2)+dot(X(k/10),Y(h.pred(k*100)),gold,5);
   for(let i=0;i<=4;i++)g+=L(X(i),281,i+' s',dim,15,'middle');
   g+=L(19,306,'Model',gold,16)+L(102,306,'Reference',sea,16)+R(306,'Time after clearance');
   stats=[['Test A RMSE',f(r.fit_RMSE_MW)+' MW'],['Test B RMSE',b?f(r.test_RMSE_MW)+' MW':'Hidden'],['Reference',c.A?'Local CSV':'Synthetic']];
   note=b?(h.err<.01?'The settings reproduce these samples. Use a new event for a blind check if you adjusted the model after seeing B.':'At equal timestamps, compare the start of return and the ramp. Check settings before adding a zone.'):'Adjust delay and ramp on A. Reveal B without retuning. Python uses −1 for the hidden score.';
   if(b)note='At 1.0 s the model predicts '+f(r.predicted_B_at_1s_MW,1)+' MW. The reference is '+f(r.reference_B_at_1s_MW,1)+' MW. '+note;
   desc='Model and reference active power every 100 milliseconds since voltage clearance. The dots show reference samples.';stamp=f(k/10,1)+' s';
  }
  return {g,stats,note,stamp,desc}
 }

 const el=(tag,s,cls='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=s;return e};
 let pythonURL;
 function engine(){
  if(window.labPythonSource)return Promise.resolve(window.labPythonSource);
  if(!pythonURL)pythonURL=new Promise((ok,no)=>{const tag=document.createElement('script');tag.src='../assets/python-local.js';tag.onload=()=>ok(window.labPythonSource);tag.onerror=()=>{pythonURL=null;no(Error('Extract the full course archive to use Python.'))};document.head.append(tag)});
  return pythonURL;
 }
 for(const host of document.querySelectorAll('.sys-lab')){
  const id=+host.dataset.lab,$=q=>host.querySelector(q)||dialog.querySelector(q),all=q=>Array.from(host.querySelectorAll(q));
  const fields=all('.sys-params input'),src=$('textarea'),code=src.defaultValue,panel=$('.sys-panel'),graph=$('.sys-svg'),go=$('.sys-play'),scrub=$('.sys-scrub'),insight=$('.sys-insight'),status=$('.sys-result');
  const key=(id>=13?'dcgi:field-preview-2:':'dcgi:spectrum-21:')+location.pathname+':'+id;
  let u=0,resume=false,anim,proc,seq=0,busy,timer,answer=-1,selected=fields[0],state,result;
  let imported={}, firstFit=null;const inputs=()=>Object.assign({},imported,Object.fromEntries(fields.map(h=>[h.name,h.type==='checkbox'?+h.checked:+h.value])));
  function save(){try{localStorage.setItem(key,JSON.stringify({params:inputs(),answer,src:src.value.slice(0,16000)}))}catch{}}
  function assign(vals){fields.forEach(h=>{if(typeof vals[h.name]==='number'){if(h.type==='checkbox')h.checked=!!vals[h.name];else h.value=vals[h.name]}})}
  function stop(){cancelAnimationFrame(anim);anim=null;go.textContent='Play'}
  function show(p,fresh=false){
   u=p;const {g,stats,note,stamp,desc}=render(id,state,result,p);
   graph.innerHTML='<svg role="img" viewBox="0 0 560 318" aria-label="'+desc+'">'+g+'</svg>';
   $('.sys-time').textContent=stamp;scrub.value=Math.round(p*1000);scrub.setAttribute('aria-valuetext',stamp);
   if(fresh){
    $('.sys-readings').replaceChildren(...stats.map(([name,s])=>{const span=el('span',name);span.append(el('b',s));return span}));
    insight.textContent=note;
   }
  }
  function point(h){
   selected=h;const line=src.value.split('\n').find(s=>s.trim().startsWith(h.dataset.line))||'';
   $('.sys-eq').textContent=line.trim()||'The original expression has changed.';
   return line;
  }
  function cancel(){seq++;proc?.terminate();clearTimeout(timer);busy=false;$('.sys-run').disabled=false;$('.sys-cancel').hidden=true}
  function refresh(h){
   cancel();stop();resume=false;state=inputs();result=solve(id,state);
   fields.forEach(b=>{const v=state[b.name];b.parentElement.querySelector('output').textContent=b.type==='checkbox'?(v?'On':'Off'):v+' '+b.dataset.unit});
   point(h||selected);show(id===11?(state.tone-5)/40:id===15?.25:id===13?1:.125,true);
      if(id===15){
    const readout=$('.fit-log');
    if(state.test===2&&!firstFit) firstFit={w:state.wait,r:state.ramp,z:state.zones,e:result.test_RMSE_MW};
    if(!firstFit)readout.textContent='Step 1 · Fit A. Your first result for B will be recorded here. RMSE is the root mean square error over 41 samples.';
    else{
     const changed=state.wait!==firstFit.w||state.ramp!==firstFit.r||state.zones!==firstFit.z;
     const first='First reveal of B · '+firstFit.w+' ms delay, '+firstFit.r+' ms ramp, '+firstFit.z+(firstFit.z===1?' zone':' zones')+' · '+f(firstFit.e,2)+' MW RMSE.';
     readout.textContent=first+(changed?' The settings changed after the reveal. Treat the new fit as exploratory.':' Reset settings to start a new comparison.');
    }
   }
   status.replaceChildren();$('.sys-case').textContent='case = '+JSON.stringify(state,null,2);
  }
  const radios=all('.sys-check input');
  function respond(k){
   answer=k;const good=k===+host.dataset.ok;const reply=$('.sys-feedback');
   reply.textContent=k<0?'':(good?'Correct. '+reply.dataset.yes:'Try again. '+reply.dataset.no);
   reply.classList.toggle('yes',good);
  }
  try{const keep=JSON.parse(localStorage.getItem(key));if(keep){assign(keep.params);if(id===15){assign({test:1})}if(typeof keep.src==='string')src.value=keep.src;if(radios[keep.answer]){radios[keep.answer].checked=true;respond(keep.answer)}}}catch{}
  fields.forEach(h=>{h.addEventListener('input',()=>{refresh(h);save()});h.onfocus=()=>point(h)});
  all('[data-set]').forEach(b=>b.onclick=()=>{if(id===15&&b.textContent==='Try two zones'&&!firstFit){assign({test:2,zones:1});refresh();}assign(JSON.parse(b.dataset.set));refresh();save()});
  radios.forEach((r,i)=>r.addEventListener('change',()=>{respond(i);save()}));
  $('.sys-reset').onclick=()=>{firstFit=null;assign(Object.fromEntries(fields.map(h=>[h.name,h.type==='checkbox'?+h.defaultChecked:+h.defaultValue])));refresh(fields[0]);save()};
  scrub.oninput=()=>{stop();resume=true;show(+scrub.value/1000)};
  go.onclick=()=>{
   if(anim){stop();resume=true;return}
   const begin=performance.now()-(resume && u<1 ? u*7000 : 0);resume=false;go.textContent='Pause';
   let last=-50;
   function tick(t){const p=max(0,min(1,(t-begin)/7000));if(t-last>=45||p===1){show(p);last=t}if(p<1)anim=requestAnimationFrame(tick);else stop()}
   anim=requestAnimationFrame(tick)
  };
  host.addEventListener('toggle',()=>{if(!host.open)stop()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  const dialog=el('dialog','','sys-dialog');dialog.setAttribute('aria-label',host.querySelector('summary').innerText);document.body.append(dialog);
  const marker=document.createComment('Experiment workspace'),expand=$('.sys-expand');
  expand.onclick=()=>{if(dialog.open){dialog.close();return}panel.before(marker);dialog.append(panel);dialog.showModal();expand.textContent='Exit full screen';expand.focus()};
  dialog.onclose=()=>{stop();marker.replaceWith(panel);expand.textContent='Full screen';expand.focus()};

  const csvButton=el('button','Download reference results (CSV)','case-export');
  csvButton.type='button';
  $('.sys-reset').after(csvButton);
  csvButton.onclick=()=>window.downloadEngineeringCase(host.id,state,result);
  const python=$('.sys-python'),run=$('.sys-run'),abort=$('.sys-cancel');
  $('.sys-reveal').onclick=()=>{
   python.open=true;const line=point(selected);src.focus();
   if(line){const i=src.value.indexOf(line);src.setSelectionRange(i,i+line.length);src.scrollTop=Math.max(0,(src.value.slice(0,i).split('\n').length-3)*parseFloat(getComputedStyle(src).lineHeight))}
   src.scrollIntoView({block:'center'});
  };
  src.oninput=()=>{cancel();status.textContent='Run your code to check the edited result.';point(selected);save()};
  $('.sys-restore').onclick=()=>{src.value=code;src.oninput()};
  abort.onclick=()=>{cancel();status.textContent='Run stopped.'};
  run.onclick=async()=>{
   cancel();busy=true;run.disabled=true;abort.hidden=false;const rev=seq;status.textContent='Running locally…';
   try{
    const engineText=await engine();if(rev!==seq)return;
    const url=URL.createObjectURL(new Blob([engineText],{type:'text/javascript'}));proc=new Worker(url);URL.revokeObjectURL(url);
    const error=s=>{cancel();status.textContent=s};
    timer=setTimeout(()=>error('Time limit reached. Try a shorter calculation.'),6500);
    proc.onerror=()=>error('Python could not start. Use the complete local archive or reload the page.');
    proc.onmessage=e=>{
     if(rev!==seq)return;
     const {error:err,values}=e.data;
     if(err||!values){error(err||'Return a dictionary of numbers.');return}
     cancel();let ok=true;const rows=[];
     for(const k of new Set([...Object.keys(result),...Object.keys(values)])){
      const x=result[k],y=values[k],pass=Number.isFinite(x)&&Number.isFinite(y)&&abs(x-y)<1e-8*max(1,abs(x),abs(y));
      ok=ok&&pass;rows.push(k+'   '+(x===undefined?'—':f(x,6))+'   '+(y===undefined?'—':Number.isFinite(y)?f(y,6):'Invalid')+(pass?'':'   ←'));
     }
     status.replaceChildren(el('strong',ok?'Python matches the chart.':'Your result differs. The reference graph is unchanged.'),el('pre','Quantity   Chart   Python\n'+rows.join('\n')));
    };
    proc.postMessage({code:src.value+'\ncase = '+JSON.stringify(inputs())+'\nresult = solve(case)\n',request:rev});
   }catch(e){cancel();status.textContent=e.message}
  };
  if(id===15){
    const wrap=$('.csv-unit'),file=wrap.querySelector('input'),stateText=wrap.querySelector('[role=status]');
    wrap.querySelector('.clear-refs').onclick=()=>{file.value='';imported={};firstFit=null;assign({test:1});refresh();stateText.textContent='Synthetic samples restored.'};
    file.onchange=async()=>{
     const f=file.files[0];if(!f)return;
     try{
      if(f.size>30000)throw Error();
      const rows=(await f.text()).trim().split(/\r?\n/);
      if(rows.shift().trim()!=='time_ms,A_MW,B_MW'||rows.length!==41)throw Error();
      const a=[],b=[];rows.forEach((row,i)=>{
       const parts=row.split(',');if(parts.length!==3||parts.some(v=>!v.trim()||!Number.isFinite(Number(v))))throw Error();
       const [t,x,y]=parts.map(Number);if(t!==i*100||min(x,y)<0||max(x,y)>120)throw Error();a.push(x);b.push(y);
      });imported={A:a,B:b};firstFit=null;assign({test:1});refresh();stateText.textContent=imported.A.length+' samples per test loaded locally. Verify the meter and time origin.';
     }catch{file.value='';stateText.textContent='File rejected. Use the template, 41 complete rows and values from 0 to 120 MW. Previous data retained.'}
    }
  }

  refresh();
  const open=()=>{if(location.hash==='#'+host.id){host.open=true;host.scrollIntoView({block:'start'})}};
  window.addEventListener('hashchange',open);open();
 }
})();
