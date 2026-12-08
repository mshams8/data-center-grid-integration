/* Teaching calculations use local controls only. Edited Python runs in a disposable worker. */
"use strict";
(() => {
 const {sin,cos,sqrt,hypot,PI,abs,max,min}=Math,T=PI*2;
 function solve(id,c){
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
 const curve=(N,fn,col,w=3)=>'<polyline points="'+Array.from({length:N+1},(_,i)=>fn(i/N).join(',')).join(' ')+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
 function render(id,c,r,u){
  let g='',stats,note,stamp,desc;
  if(id===10){
   const freq=c.tone,angle=c.shift*T/360,scale=c.peak*c.groups,full=scale*(1+c.third/100);
   const y=t=>{let sum=0;for(let j=0;j<c.groups;j++){const a=t*T*2-j*angle;sum+=c.peak*(sin(a)+c.third/100*sin(3*a))}return 114-61*sum/full};
   g+=label(17,28,'Campus swing · MW',pale,19)+label(537,28,'±'+f(full)+' scale',dim,17,'end');
   g+=line(22,114,536,114)+curve(260,t=>[22+514*t,y(t)],sea)+line(22+514*u,42,22+514*u,182,dim,1)+dot(22+514*u,y(u),gold);
   g+=label(22,201,'0 s',dim,16)+label(538,201,f(2/freq,3)+' s',dim,16,'end')+line(18,215,540,215);
   [[r.fundamental_MW,freq,sea],[r.third_MW,3*freq,gold]].forEach(([v,h,k],i)=>{let Y=245+i*38;g+=label(18,Y+5,h+' Hz',k)+line(114,Y,394,Y,edge,12)+line(114,Y,114+280*v/scale,Y,k,12)+label(538,Y+6,f(v)+' MW',k,18,'end')});
   stats=[['Fundamental',f(r.fundamental_MW)+' MW'],['Third harmonic',f(r.third_MW)+' MW'],['Combined RMS',f(r.rms_MW)+' MW']];
   desc='Two cycles of the summed load change. Bars show peak MW at '+freq+' and '+3*freq+' Hz.';
   note=r.rms_MW<1e-9?'Both modeled components cancel. Check what changes when job timing drifts.':r.fundamental_MW<1e-9?'The fundamental cancels, yet '+f(r.third_MW)+' MW remains at '+3*freq+' Hz. A single-frequency check would miss it.':'Changing the spacing rotates the third harmonic three times as far as the fundamental. Compare both bars at the meter.';
   stamp=f(2*u/freq,3)+' s';
  }else if(id===11){
   const off=h=>solve(11,{...c,buffer:0,tone:h}).shaft_torque_pu;
   const on=h=>solve(11,{...c,buffer:1,tone:h}).shaft_torque_pu;
   const scale=.02/(2*c.damping/100)*1.06;
   const x=h=>42+486*(h-5)/40,y=v=>223-v*159/scale,chosen=c.buffer?on:off;
   g=label(16,26,'Shaft torque · pu peak')+label(540,26,'Mode '+c.natural+' Hz',dim,17,'end')+label(18,53,'Unbuffered',gold,17)+label(166,53,'With battery',sea,17);
   g+=line(42,223,528,223)+line(x(c.natural),63,x(c.natural),223,dim,1)+line(x(c.tone),63,x(c.tone),223,sky,2);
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
   g+=label(20,170,'0 s',dim,16)+label(540,170,f(2/c.tone,3)+' s',dim,16,'end');
   [['Original',c.peak,gold],['Software',r.software_MW,sky],['Storage',r.storage_MW,sky],['Both',r.both_MW,sea]].forEach(([name,m,k],i)=>{const Y=196+i*32;g+=label(18,Y+6,name,k)+line(131,Y,399,Y,edge,10)+line(131,Y,131+268*m/c.peak,Y,k,10)+label(539,Y+6,f(m)+' MW',k,18,'end')});
   stats=[['Grid peak swing',f(r.both_MW)+' MW'],['Energy swing',f(r.swing_kWh,3)+' kWh'],['Job delay',f(r.extra_minutes)+' min']];
   desc='Two cycles before and after both controls. Four bars compare peak oscillation amplitude in MW.';
   note='With both controls the battery supplies a peak of '+f(r.battery_peak_MW)+' MW. '+(c.limit>=r.software_MW?'The MW command already covers the shaped swing. Try changing bandwidth.':'The storage command is capped. Raise its MW limit, then test the bandwidth.')+' The delay is an input assumption.';
   stamp=f(2*u/c.tone,3)+' s';
  }
  return {g,stats,note,stamp,desc};
 }
 const el=(tag,s,cls='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=s;return e};
 let pythonURL;
 function engine(){
  if(window.labPythonSource)return Promise.resolve(window.labPythonSource);
  if(!pythonURL)pythonURL=new Promise((ok,no)=>{const tag=document.createElement('script');tag.src='assets/python-local.js';tag.onload=()=>ok(window.labPythonSource);tag.onerror=()=>{pythonURL=null;no(Error('Extract the full course archive to use Python.'))};document.head.append(tag)});
  return pythonURL;
 }
 for(const host of document.querySelectorAll('.sys-lab')){
  const id=+host.dataset.lab,$=q=>host.querySelector(q)||dialog.querySelector(q),all=q=>Array.from(host.querySelectorAll(q));
  const fields=all('.sys-params input'),src=$('textarea'),code=src.defaultValue,panel=$('.sys-panel'),graph=$('.sys-svg'),go=$('.sys-play'),scrub=$('.sys-scrub'),insight=$('.sys-insight'),status=$('.sys-result');
  const key='dcgi:spectrum-21:'+location.pathname+':'+id;
  let u=0,resume=false,anim,proc,seq=0,busy,timer,answer=-1,selected=fields[0],state,result;
  const inputs=()=>Object.fromEntries(fields.map(h=>[h.name,h.type==='checkbox'?+h.checked:+h.value]));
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
   point(h||selected);show(id===11?(state.tone-5)/40:.125,true);
   status.replaceChildren();$('.sys-case').textContent='case = '+JSON.stringify(state,null,2);
  }
  const radios=all('.sys-check input');
  function respond(k){
   answer=k;const good=k===+host.dataset.ok;const reply=$('.sys-feedback');
   reply.textContent=k<0?'':(good?'Correct. '+reply.dataset.yes:'Try again. '+reply.dataset.no);
   reply.classList.toggle('yes',good);
  }
  try{const keep=JSON.parse(localStorage.getItem(key));if(keep){assign(keep.params);if(typeof keep.src==='string')src.value=keep.src;if(radios[keep.answer]){radios[keep.answer].checked=true;respond(keep.answer)}}}catch{}
  fields.forEach(h=>{h.addEventListener('input',()=>{refresh(h);save()});h.onfocus=()=>point(h)});
  all('[data-set]').forEach(b=>b.onclick=()=>{assign(JSON.parse(b.dataset.set));refresh();save()});
  radios.forEach((r,i)=>r.addEventListener('change',()=>{respond(i);save()}));
  $('.sys-reset').onclick=()=>{assign(Object.fromEntries(fields.map(h=>[h.name,h.type==='checkbox'?+h.defaultChecked:+h.defaultValue])));refresh(fields[0]);save()};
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
  refresh();
  const open=()=>{if(location.hash==='#'+host.id){host.open=true;host.scrollIntoView({block:'start'})}};
  window.addEventListener('hashchange',open);open();
 }
})();
