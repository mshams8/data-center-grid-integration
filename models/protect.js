(()=>{
const el=id=>document.getElementById('px'+id), root=el('Box'), end=1000, svg=el('Plot');
let mode='dip',now=0,anim=0,origin;
const duration=()=>Number(el('Dur').value), fmt=v=>String(+v.toFixed(2));
function state(ms,kind,len){
 const high=kind==='swell', dir=el('Dir').value==='low'?-1:1, on=ms>=0&&ms<len;
 const reading=high?(on?1.16:ms>=len&&ms<len+150?1.08:1):60+(on?dir:0);
 const qualified=ms>=100&&len>=100, returning=ms-len-250;
 const frac=!qualified?1:high?.5+.5*Math.max(0,Math.min(1,returning/400)):.5;
 const p=high?80:80+5*(reading-60);
 const phase=ms<0?'Before event':on&&!qualified?'Timer running':!qualified?'Timer reset • no cessation':on?'Half the UPS input ceases':!high?'60 Hz restored • half stays off':ms<len+150?'Outside reconnection band':returning<0?'Reconnection timer running':frac<1?'Ramping back':'Demand restored';
 const block=ms<0?0:on&&!qualified?1:!qualified?4:on?2:!high||returning<0?3:4;
 return {reading,phase,block,frac,a:20+p,b:20+p*frac,ms,elapsed:Math.max(0,Math.min(100,len,ms))};
}
const X=ms=>51+(ms+50)*528/1050, Y=m=>177-(m-50)*2.45;
function chart(){
 let s='<title>Grid demand in MW versus time from event onset in ms. Read exact values with the slider.</title>';
 for(let v of [50,70,90,110])s+='<path d="M51 '+Y(v)+'H579" stroke="#c4d9d6"/><text x="42" y="'+(Y(v)+6)+'" text-anchor="end">'+v+'</text>';
 for(let m of [0,250,500,750,1000])s+='<text x="'+X(m)+'" y="204" text-anchor="middle">'+m+'</text>';
 for(let key of ['a','b']){
  const path=Array.from({length:1051},(_,i)=>X(i-50).toFixed(1)+','+Y(state(i-50,mode,duration())[key]).toFixed(1)).join(' ');
  s+='<polyline points="'+path+'" stroke="'+(key==='a'?'#00665e':'#aa4413')+'" stroke-width="'+(key==='a'?'7':'4')+'" '+(key==='b'?'stroke-dasharray="10 6"':'')+' fill="none"/>';
 }
 svg.innerHTML=s+'<g id="pxCursor"><path d="M0 18V180" stroke="#173746" stroke-width="2"/><circle r="7" fill="#00665e"/><circle r="5" fill="#aa4413"/></g>';
}
function draw(){
 const s=state(now,mode,duration()), hv=mode==='swell',cur=el('Cursor');
 cur.setAttribute('transform','translate('+X(now)+' 0)');cur.children[1].setAttribute('cy',Y(s.a));cur.children[2].setAttribute('cy',Y(s.b));
 el('Time').value=now;el('Time').setAttribute('aria-valuetext',now+' ms, '+s.phase+', PERC1 style '+fmt(s.a)+' MW, PERC2 style '+fmt(s.b)+' MW');
 el('Now').textContent=now+' ms';el('Phase').textContent=s.phase;
 const ups1=s.a-20,ups2=s.b-20;
 el('Balance').textContent='UPS input '+fmt(ups1)+' / '+fmt(ups2)+' MW. Add 20 MW cooling to each.';
 el('A').textContent=fmt(s.a)+' MW';el('B').textContent=fmt(s.b)+' MW';
 const steps=[fmt(s.reading)+(hv?' pu':' Hz'),s.elapsed===100?'Operated':now>=duration()?'Reset':s.elapsed+' / 100 ms',fmt(100*s.frac)+'% drawing',s.frac===1?'All online':!hv?'Held off':now<duration()+150?'Blocked':now<duration()+250?(now-duration()-150)+' / 100 ms':'Enabled',fmt(s.b)+' MW'];
 root.querySelectorAll('li').forEach((li,i)=>{li.classList.toggle('pxHot',i===s.block);li.querySelector('b').textContent=steps[i]});
}
function pause(){cancelAnimationFrame(anim);anim=0;el('Play').textContent='Play'}
function jump(n){pause();now=n;draw()}
function advance(ts){now=Math.min(end,Math.round(-50+(ts-origin)/10));draw();if(now<end)anim=requestAnimationFrame(advance);else pause()}
el('Play').onclick=()=>{if(anim)return pause();if(now>=end)now=-50;origin=performance.now()-10*(now+50);el('Play').textContent='Pause';anim=requestAnimationFrame(advance)};
function refresh(){
 const hv=mode==='swell',len=duration();
 el('Length').textContent=len+' ms';el('Direction').hidden=hv;
 const low=el('Dir').value==='low', trips=len>=100;
 el('Description').textContent=hv?'Apply 1.16 pu (upper threshold 1.10 pu). After the swell, hold 1.08 pu for 150 ms before returning to 1.00 pu. The return band is 0.95–1.05 pu.':'Apply '+(low?'59 Hz (low threshold 59.5 Hz)':'61 Hz (high threshold 60.5 Hz)')+'. Both rules use immediate droop with no deadband. UPS demand before cessation is 80 + 5 × (frequency − 60) MW. Assume adequate headroom.';
 el('Explain').textContent=hv?'The PERC1-style trace assumes constant power with no external relay. After a qualifying swell the PERC2-style rule waits 100 ms inside the return band, then ramps for 400 ms.':'Only the PERC2-style rule has timed frequency protection. Droop changes the UPS command. Protection changes the fraction drawing power. Check actual restart logic before applying this assumption.';
 el('Check').textContent=hv?'What does the meter show at 1.08 pu?':'When frequency returns to 60 Hz, do both rules give 100 MW?';
 el('Answer').textContent=hv?(trips?'The single rule stays at 100 MW. The second stays at 60 MW until voltage enters the band and the wait expires. At 1.08 pu the trigger has cleared but the return is still blocked.':'Both stay at 100 MW. The swell ends before the timer expires, so there is no return ramp.'):(trips?'Only the first returns to 100 MW. In the second, 20 MW of cooling plus half of the restored 80 MW command gives 60 MW. The affected half does not automatically reconnect.':'Yes. Droop changes demand during the excursion, but the timer never expires. Both rules return to 100 MW.');
 el('Reveal').open=false;
 el('Scenario').textContent=(hv?'Swell':low?'Underfrequency':'Overfrequency')+' · '+len+' ms';
 el('Compare').textContent=hv?'At 80 ms, which measurements change while the meter stays at 100 MW?':'At 80 ms, how much does droop change demand before frequency returns?';
 root.querySelectorAll('[data-length]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.length===len)));
 el('Marks').replaceChildren();
 let marks=[['Before',-50],['Onset',0]];
 if(len>100)marks.push(['Timer expires',100]);
 marks.push([len===100?'Timer expires · Event ends':'Event ends',len]);
 if(hv){
  marks.push(['In band',len+150]);
  if(trips)marks.push(['Ramp start',len+250],['Ramp end',len+650]);
 }
 marks.push(['Final',end]);
 for(let [label,n] of marks){
  const btn=document.createElement('button');btn.dataset.ms=n;btn.textContent=label+' · '+n+' ms';btn.onclick=()=>jump(n);el('Marks').append(btn)
 }
 chart();jump(-50);
}
el('Time').oninput=e=>jump(+e.target.value);el('Dur').oninput=refresh;el('Dir').onchange=refresh;
el('Again').onclick=()=>{jump(-50);el('Play').click()};
el('Csv').onclick=()=>{
 const rows=['Time_ms,Input_'+(mode==='swell'?'pu':'Hz')+',PERC1_style_MW,PERC2_style_MW,PERC2_online_pct'];
 for(let i=-50;i<=end;i++){let s=state(i,mode,duration());rows.push([i,s.reading,s.a,s.b,s.frac*100].map(fmt).join(','))}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}));a.download='41-'+(mode==='swell'?mode:el('Dir').value)+'-'+duration()+'ms.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
};
function select(m){
 pause();stop();if(mode!==m){el('Dur').value='160';el('Dir').value='low'}mode=m;root.hidden=m==='dip';el('Dip').hidden=!root.hidden;
 document.querySelectorAll('[data-pick]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pick===m)));
 if(!root.hidden)refresh();else {chartDip()}
}
function chartDip(){window.dispatchEvent(new Event('resize'))}
document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{history.replaceState(null,'','#'+b.dataset.pick);select(b.dataset.pick)});
root.querySelectorAll('[data-length]').forEach(b=>b.onclick=()=>{el('Dur').value=b.dataset.length;refresh();jump(duration())});
document.querySelectorAll('[data-dip]').forEach(b=>b.onclick=()=>{preset([.4,+b.dataset.dip,400]);});
function describeDip(){
 const [v,b,c]=inputs;
 document.querySelectorAll('[data-dip]').forEach(btn=>btn.setAttribute('aria-pressed',String(v===.4&&b===+btn.dataset.dip&&c===400)));
 const w=v<.5?(b>=300?c:100):null;
 document.getElementById('dipInfo').innerHTML='<strong>'+fmt(v)+' pu · '+b+' ms dip</strong> · Single wait = PERC1 style. Two zones = PERC2 style.<br>'+(w===null?'No cessation for this voltage.':'Waits after clearance: 100 ms / '+w+' ms.');
}
targets.forEach(e=>e.addEventListener('input',describeDip));
new MutationObserver(describeDip).observe(q('#marks'),{childList:true});
describeDip();
function locate(){const m=location.hash.slice(1);select(['swell','frequency'].includes(m)?m:'dip')}
window.addEventListener('hashchange',locate);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
if(['#frequency','#swell'].includes(location.hash))locate();
function startCompare(){if(location.hash==='#compare'){preset([.4,275,400]);describeDip();document.getElementById('compare').scrollIntoView()}}
window.addEventListener('hashchange',startCompare);startCompare();
})();
