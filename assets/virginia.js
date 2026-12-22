// Public record and a separate, deliberately small teaching system.
// The diagram is an original abstraction. No customer settings are inferred.
(() => {
'use strict';

const record = [
 ['Before','Before the fault','Normal supply','Read the line from A to C. The diagram shows one corridor in a wider grid. The data centers below are regional observations, with no assigned bus.'],
 ['Fault','07:56:09 EDT','A fault near A','The 230 kV line opens. An immediate reclose fails. The first three voltage depressions appear close together in the recordings.'],
 ['Retry','07:56:25–30','Two more dips','Both ends try again in succession. The fault persists. Each attempt briefly exposes customers to another voltage dip.'],
 ['Wave 1','07:56:33','Demand falls','Dominion estimates 2,970 MW transferred to backup after the dips. With less demand, voltage rose. PJM reports a regional peak of 60.092 Hz during the 07:56 minute.'],
 ['Lockout','07:57:25–30','The line locks out','The last attempts produce dips six and seven. The two line ends lock out. The surrounding network continues to supply customers.'],
 ['Wave 2','07:57:40','High voltage prompts another transfer','A further 1,099 MW moves to backup. The two transfer estimates sum to 4,069 MW. The zonal snapshots show a different quantity, a net fall of 3,869 MW.'],
 ['Balance','Within 9 min','Balancing improves','PJM’s area control error returns within its operating limit. Operators and capacitor switching help reduce high voltage. Some customers are still on backup.'],
 ['Return','Within 30 min','Customers restore grid demand','Dominion reports customer load back on the grid. The record does not show that the faulted line returned to service or that all batteries had recharged.']
];
const types = [
 ['Ride-through',3,'The meter shows no drop. The servers alone cannot tell you that.'],
 ['Transient',17,'Demand falls and immediately starts to ramp back. A slow meter can miss the drop.'],
 ['Temporary',12,'Demand starts returning after a delay of 1–20 minutes. Check the delay and ramp separately.'],
 ['Sustained',6,'Return begins after at least 20 minutes. A short simulation can miss this recovery.']
];
const inputs = [
 ['low','Transfer below',.40,.80,.05,.55,'pu',2],
 ['high','Transfer above',1.04,1.16,.01,1.09,'pu',2],
 ['delay','Temporary delay',1,19,1,5,'min',0],
 ['ramp','Ramp duration',10,180,10,60,'s',0],
 ['h','System inertia H',2,8,.5,4,'s',1]
];
// Independent scenario. Time step 1/100 s; the high and low pulses are prescribed.
function simulate({low,high,delay,ramp,h}) {
 const start = [Infinity,low>.50?2:Infinity,low>.50?2:Infinity,high<1.10?7:Infinity];
 const wait = [0,0,60*delay,1200];
 const row = t => start.map((s,i)=> t<s ? 100 : Math.min(100,Math.max(0,100*(t-s-wait[i])/ramp)));
 const series = [];
 let f=0, integral=0, minP=400, maxF=60, minF=60;
 for(let k=0;k<=150000;k++){
   const t=k/100, loads=row(t), p=loads.reduce((a,b)=>a+b,0);
   const v = k>=200 && k<210 ? .50 : k>=700 && k<800 ? 1.10 : 1;
   minP=Math.min(p,minP);maxF=Math.max(maxF,60+f);minF=Math.min(minF,60+f);
   if(k%100===0 || k<1200&&k%5===0 || [199,209,699,799].includes(k))
     series.push({t,v,p,hz:60+f,loads});
   const df=(400-p-2000*f-integral)*60/(2*h*20000);
   integral+=200*f*.01;
   f+=df*.01;
 }
 return {series,minP,maxF,minF,start};
}
if(typeof module!=='undefined')module.exports={simulate};
if(typeof document==='undefined')return;
const host=document.querySelector('#replay-virginia');
if(!host)return;
const $=q=>host.querySelector(q);
const buttons=(labels,attr)=>labels.map((s,i)=>'<button type="button" data-'+attr+'="'+i+'">'+s+'</button>').join('');
const cfg=inputs.map(([id,label,min,max,step,v,u])=>'<label>'+label+' <output for="va-'+id+'"></output><input type="range" id="va-'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></label>').join('');
const colors=['#65e1ce','#ffbd62','#abcbff'];
host.innerHTML='<div class="va-modes" role="group" aria-label="Select case">'+buttons(['Event replay','What if?'],'mode')+'</div>'+
 '<div class="va-shell"><div class="va-config" hidden><strong>Illustrative grid · Four 100 MW blocks</strong><div>At 2 s, voltage dips to 0.50 pu for 0.10 s. At 7 s, it rises to 1.10 pu for 1 s. Try 0.50 and 1.10 as the two thresholds. Will either wave occur?</div><div class="va-knobs">'+cfg+'</div><button type="button" class="va-reset">Reset assumptions</button><div class="va-result"></div></div>'+
 '<div class="va-stage"><div class="va-time"></div><strong class="va-title"></strong><div class="va-grid"></div><div class="va-desc"></div><div class="va-plots"></div></div></div>'+
 '<div class="va-transport"><button type="button" class="va-play">Play</button><input type="range" aria-label="Replay position" min="0" max="7" step="1" value="0"><button type="button" aria-label="Previous step" class="va-prev">←</button><button type="button" aria-label="Next step" class="va-next">→</button></div>'+
 '<div class="va-stops" role="group" aria-label="Jump to milestone"></div><div class="va-copy" aria-live="polite"></div>'+
 '<div class="va-sub"></div><div class="va-groups" role="group" aria-label="Examine a response pattern"></div><div class="va-insight"></div>'+
 '<details class="va-equations" hidden><summary>How the teaching model works</summary><div>These are four equal blocks on a separate grid. The first stays online. Blocks two and three transfer if the dip is strictly below the low threshold. Block four transfers if the rise is strictly above the high threshold. Each block transfers at most once. Return starts immediately, after the selected delay, or after 20 minutes, respectively. All affected blocks ramp linearly to 100 MW. Backup serves the balance. Losses and recharge are omitted.</div>'+
 '<div>For the 20,000 MVA equivalent, let x = f − 60 Hz and P be grid demand in MW. The surplus is 400 − P. Frequency follows (2H × 20,000 / 60) dx/dt = 400 − P − 2,000x − z, with dz/dt = 200x and both states initially zero. A 0.01 s forward Euler step integrates this illustrative balancing control. The plots use fixed scales for voltage (0.4–1.2 pu), demand (0–400 MW) and frequency (60 ± 0.12 Hz). The voltage pulses are fixed inputs even if no MW transfers. They are independent of this frequency calculation.</div><div>Use the plots to test sensitivity. This model cannot establish actual UPS thresholds, determine compliance or reconstruct PJM frequency.</div></details>';
const slider=$('.va-transport input'), play=$('.va-play');
let mode=0, index=0, group=0, timer, sim, chart, stops;
const pressed=(sel,key,n)=>host.querySelectorAll(sel).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset[key]===n)));
const svg=(vb,label,body)=>'<svg viewBox="0 0 '+vb+'" role="img" aria-label="'+label+'">'+body+'</svg>';
const line=(d,c,w=2)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
const txt=(x,y,t,c='#eff9ff',size=13,align='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" fill="'+c+'" font-size="'+size+'">'+t+'</text>';
const dot=(x,y,c,r=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const [green,gold,blue]=colors, muted='#bad4db';
function corridor(i){
 const state=i===0?'Closed':i<4?'Open':'Locked out',c=i?gold:green;
 let g=txt(190,16,'230 kV corridor · simplified',muted,14);
 for(const [x,name] of [[30,'A'],[190,'B'],[350,'C']])
   g+=txt(x,42,name,'white',17)+line('M'+x+' 51v42',i?muted:green,5);
 g+=line('M30 72H61 M83 72H297 M319 72H350',i?'#86a3b3':green,3);
 for(const x of [61,297])
   g+=dot(x,72,c,3.8)+dot(x+22,72,c,3.8)+line('M'+x+' 72l22 '+(i?-17:0),c,3)+txt(x+11,112,state,c,14);
 if(i) g+=line('M124 49l-12 21h14l-13 22','#ff966f',4)+txt(121,41,'Fault site',gold,13);
 g+=txt(190,112,i===1||i===2?'Reclosing':i===4?'Final attempts':'',muted,13);
 return svg('380 121','Stations A, B and C. '+(i?'Fault near A. ':'')+'Both ends '+state+'.',g);
}
function regional(i){
 const dips=[0,3,5,5,7,7,7,7][i];
 const tags=['Voltage dips','First transfer','Second transfer','Zonal drop'];
 const vals=[dips+' of 7',i>=3?'2,970 MW':'—',i>=5?'1,099 MW':'—',i>=5?'3,869 MW':'—'];
 let g='';
 for(let k=0;k<4;k++){
   const y=13+27*k,c=k===0?green:k===3?blue:gold;
   g+=txt(0,y,tags[k],muted,13,'start')+txt(378,y,vals[k],c,14,'end');
   if(!k) for(let d=0;d<7;d++) g+=line('M'+(118+d*23)+' '+(y-10)+'v11h10v-11',d<dips?c:'#426074',2.8);
   else {
    g+=line('M115 '+(y-5)+'h163','#385366',6);
    if(vals[k]!=='—')g+=line('M115 '+(y-5)+'h'+[0,2970,1099,3869][k]*.04,c,6);
   }
 }
 g+=txt(0,125,'Frequency peak · 07:56',muted,14,'start')+txt(378,125,i>=3?'60.092 Hz':'—',blue,15,'end');
 return svg('380 132',tags.map((s,k)=>s+' '+vals[k]).join('. ')+(i>=3?'. Frequency peak 60.092 Hz in the 07:56 minute.':''),g);
}
const clock=t=>t<60?Number(t.toFixed(2))+' s':Math.floor(t/60)+' m '+Math.floor(t%60)+' s';
const X=t=>77+(t<=12?132*t/12:t<=60?132+40*(t-12)/48:172+94*(t-60)/1440);
function graphs(){
 let g='';
 const range=.12;
 for(const [j,key,label,lo,hi] of [[0,'v','pu',.4,1.2],[1,'p','MW',0,400],[2,'hz','Hz',60-range,60+range]]){
   const y=12+j*58,Y=v=>y+41*(hi-v)/(hi-lo);
   g+=txt(2,y+9,label,muted,13,'start')+line('M85 '+Y([1,400,60][j])+'H343','#4c697c',1);
   g+=txt(378,Y([1,400,60][j])+5,['1.0','400','60'][j],muted,12,'end');
   const d=sim.series.map((r,n)=>(n?'L':'M')+X(r.t).toFixed(2)+' '+Y(r[key]).toFixed(2)).join('');
   g+=line(d,colors[j],2.2);
 }
 for(const [t,label] of [[0,'0'],[7,'7 s'],[12,'12 s'],[60,'1 m'],[1500,'25 m']])
   g+=line('M'+X(t)+' 177v4',muted,1)+txt(X(t),195,label,muted,12,t===1500?'end':'middle');
 return g;
}
function drawModel(r){
 const x=X(r.t),v=[r.v.toFixed(2),r.p.toFixed(1),r.hz.toFixed(4)];
 let g=chart+line('M'+x+' 4V176','white',1.3);
 const values=[(r.v-.4)/.8,r.p/400,(r.hz-59.88)/.24];
 v.forEach((s,j)=>g+=txt(2,43+j*58,s,colors[j],15,'start')+dot(x,12+j*58+41*(1-values[j]),colors[j],3.7));
 return svg('380 201','At '+clock(r.t)+', voltage '+v[0]+' pu, grid load '+v[1]+' MW, frequency '+v[2]+' Hz.',g);
}
function branches(r){
 let g=txt(190,16,'Model bus · '+r.p.toFixed(1)+' MW',green,15)+line('M190 23V32 M35 32H345',green,3);
 r.loads.forEach((v,i)=>{
   const x=47+95*i,c=v<99.999?gold:green;
   g+=(v>0?line('M'+x+' 32v20',c,2)+line('M'+(x-6)+' 52h12l-6 10z',c):line('M'+x+' 32v8m0 12v8',muted,2))+txt(x,80,['Stay','Immediate','Delayed','Long'][i],muted,13)+txt(x,100,v.toFixed(1),c,15);
 });
 return svg('380 107','Four blocks drawing '+r.loads.map(v=>v.toFixed(1)).join(', ')+' MW from the grid.',g);
}
function selectGroup(i){
 group=i;pressed('[data-group]','group',i);
 const r=mode&&sim.series[index];
 $('.va-insight').textContent=mode?['This block rides through both pulses.','Below the low threshold, this block starts returning immediately.','Below the low threshold, this block waits for the selected delay.','Above the high threshold, this block waits 20 minutes.'][i]+' Backup now supplies '+(100-r.loads[i]).toFixed(1)+' MW.':types[i][2];
}
function draw(){
 const r=mode&&sim.series[index];
 slider.value=index;
 $('.va-prev').disabled=index===0;$('.va-next').disabled=index===+slider.max;
 const title=mode?clock(r.t):record[index][1];
 slider.setAttribute('aria-valuetext',title);
 $('.va-time').textContent=(mode?'Model · ':'July 22, 2026 · ')+title;
 $('.va-title').textContent=mode?(r.v<1?'Low voltage':r.v>1?'High voltage':r.p<400?'Backup supplies part of the load':'All four blocks on grid'):record[index][2];
 $('.va-grid').innerHTML=mode?branches(r):corridor(index);
 $('.va-desc').textContent=mode?'Illustrative model · grid MW per block · first 12 s expanded':'Regional measurements and estimates · no bus assignment';
 $('.va-plots').innerHTML=mode?drawModel(r):regional(index);
 $('.va-copy').setAttribute('aria-live',mode&&timer?'off':'polite');
 $('.va-copy').textContent=mode?'At '+title+', backup supplies '+(400-r.p).toFixed(1)+' MW. The cursor follows all three plots. The time scale changes at 12 s and 1 min.':record[index][3];
 pressed('[data-stop]','stop',stops.findIndex((s,i)=>index>=s[1] && (!stops[i+1]||index<stops[i+1][1])));
 selectGroup(group);
}
function pause(){
 clearInterval(timer);timer=null;play.textContent=index===+slider.max?'Replay':'Play';
}
function move(i){index=Math.max(0,Math.min(+slider.max,i));pause();draw()}
function configure(){
 const params={};
 for(const [id,,min,max,step,v,u,digits] of inputs){
  const el=$('#va-'+id);params[id]=+el.value;
  el.previousElementSibling.textContent=(+el.value).toFixed(digits)+' '+u;
  el.setAttribute('aria-valuetext',el.previousElementSibling.textContent);
 }
 sim=simulate(params);chart=graphs();
 $('.va-result').textContent='Minimum grid draw '+sim.minP.toFixed(1)+' MW · Peak '+sim.maxF.toFixed(4)+' Hz · Minimum '+sim.minF.toFixed(4)+' Hz';
}
function switchMode(m){
 mode=m;group=0;pressed('[data-mode]','mode',mode);
 $('.va-config').hidden=$('.va-equations').hidden=!mode;
 if(mode)configure();
 slider.max=mode?sim.series.length-1:record.length-1;
 stops=mode?[0,2,7,12,60,600,1207,1500].map(t=>[clock(t),sim.series.findIndex(r=>r.t===t)]):record.map((row,i)=>[row[0],i]);
 $('.va-stops').innerHTML=buttons(stops.map(r=>r[0]),'stop');
 $('.va-sub').textContent=mode?'Select a model block':'38 data centers · Select a response';
 $('.va-groups').innerHTML=buttons(types.map(([label,n])=>label+(mode?'':' · '+n)),'group');
 host.classList.toggle('va-model',!!mode);move(0);
}
host.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.mode!==undefined)switchMode(+d.mode);
 else if(d.group!==undefined){pause();selectGroup(+d.group)}
 else if(d.stop!==undefined)move(stops[+d.stop][1]);
 else if(b.matches('.va-prev'))move(index-1);
 else if(b.matches('.va-next'))move(index+1);
 else if(b.matches('.va-reset')){inputs.forEach(([id])=>{const el=$('#va-'+id);el.value=el.defaultValue});switchMode(1)}
 else if(b===play){
   if(timer){pause();return}
   if(index===+slider.max)move(0);
   const area=$('.va-stage').getBoundingClientRect();
   if(area.top<84||area.bottom>window.innerHeight-60)$('.va-stage').scrollIntoView({block:'start',behavior:'instant'});
   play.textContent='Pause';
   let hold=0;timer=setInterval(()=>{
    if(mode){
     const t=sim.series[index].t;
     if(hold>0){hold--;return}

     const next=stops.find(s=>s[1]>index)?.[1]??+slider.max;
     index=Math.min(next,index+(t<12?4:t<60?3:20));
     if([2,7].includes(sim.series[index].t))hold=6;
    }else index++;
    draw();if(index>=+slider.max)pause();
   },mode?160:4500);
 }
});
slider.addEventListener('input',()=>move(+slider.value));
$('.va-config').addEventListener('input',()=>{pause();configure();draw()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
switchMode(0);
})();
