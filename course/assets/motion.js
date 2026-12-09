(()=>{
'use strict';
const white='#f4fbff',pale='#a9c8dc',green='#66e7cd',amber='#ffc56d',blue='#9dc9ff',ink='#092335',rail='#345367';
const text=(x,y,s,c=white,z=20,a='start')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" font-size="'+z+'" fill="'+c+'">'+s+'</text>';
const path=(d,c,w=3,f='none')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+f+'" stroke-linejoin="round" stroke-linecap="round"/>';
const rect=(x,y,w,h,c,r=5)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
const dot=(x,y,c,r=6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const line=(x,y,X,Y,c,w=2)=>path('M'+x+' '+y+'L'+X+' '+Y,c,w);
const mid=(x,y,s,c,z=18)=>text(x,y,s,c,z,'middle');
const steps={
 campus:[['Normal supply','Follow the green path through the transformer, UPS, distribution unit and server power supply. The meter also counts cooling.'],['During a dip','The battery now supplies the IT path through the UPS. The separate cooling line still draws from the grid in this example.'],['Transfer back','The rectifier resumes drawing from the grid. As its contribution rises, battery discharge falls. The server load stays steady.'],['Recharge','If the charger starts while IT and cooling are at full load, imports exceed their earlier level. Check the connection limit and recharge schedule.']],
 virginia:[['Line opens','07:56:09 EDT. A conductor came free of its sleeve. Dominion’s preliminary investigation pointed to overheating at a bolted joint.'],['Voltage dips','Automatic and subsequent reclosing attempts briefly reconnected the faulted line. Fast clearing did not prevent repeated voltage dips.'],['First wave','07:56:33 EDT. Dominion estimated 2,970 MW transferred to backup following the dips. Regional frequency reached 60.092 Hz during the disturbance.'],['Voltage rises','07:57:40 EDT. As demand fell, voltage rose. Another 1,099 MW transferred. These two estimates describe different instants from the two zonal readings.'],['System response','PJM reported that the balancing authority’s area control error (ACE) was back within the limit in nine minutes. Customer restoration followed a different clock.'],['Grid supply returns','Dominion reported return within 30 minutes. Subtract the zonal load snapshots to find the headline drop. The site-by-site battery recharge schedule remains unknown.']],
 envelope:[['Pick the observation point','For this ERCOT example, use RMS voltage at the service delivery point or the applicable co-located resource bus. The shaded area shows minimum ride-through duty.'],['Follow a dip','At 0.65 pu, the Table A minimum is 0.50 s. This 0.30 s dip stays inside. Now inspect active power during the event.'],['Follow a swell','At 1.15 pu, Table A specifies 1 s. A 0.65 s swell also falls inside. For this case clause (a) calls for maintaining pre-event active power.'],['Check the recovery clock','After a qualifying undervoltage, start the return clock as voltage recovers above 0.90 pu. The applicable path determines the MW deadline.']],
 models:[['Identify the branches','CMLD organizes the network and load components. Keep the electronic load and cooling motors distinct. Compare their sum at the same meter.'],['Assess one timer set','A PERC1-style teaching response uses one delay and ramp after the dip. The electronic branch can change while cooling stays online.'],['Test another voltage zone','PERC2 permits additional voltage and timing zones. A deeper dip can select a different return. Obtain settings or test evidence for that transition.'],['Inspect fast behavior','Use EMT when phase currents or converter limits matter. Align the same voltage input, controls and pre-event power. Compare like-for-like filtered signals at the meter.']]
};
function frame(name,j,t){
 let g='',r=(t*4)%1;
 if(name==='campus'){
  const mix=[1,0,t,1][j],grid=20+80*mix+(j===3?10:0),pack=100-grid;
  const wire=(x,y,X,Y,c,on)=>{g+=line(x,y,X,Y,on?c:rail,4);if(on)for(let i=0;i<3;i++){let a=(r+i)/3;g+=dot(x+a*(X-x),y+a*(Y-y),white,3)}};
  g+=path('M118 117L315 33L666 33L666 270L118 270Z',rail,2,'#102e42')+text(26,36,'Grid meter',pale)+text(26,73,Math.round(grid)+' MW',green,31);
  wire(52,157,165,157,green,true);wire(165,157,285,157,green,mix>0);wire(285,157,586,157,pack>0?amber:green,true);
  wire(201,157,201,232,green,true);wire(201,232,429,232,green,true);
  if(j===3)wire(285,148,285,82,blue,true);else wire(285,82,285,148,amber,pack>0);
  g+=path('M32 185L52 110L72 185M23 139H81M31 124H73M38 163H66',pale)+dot(145,157,green,18)+dot(163,157,blue,18)+mid(154,201,'Transformer',pale,15);
  for(const [x,s] of [[285,'UPS'],[391,'PDU'],[486,'PSU']])g+=rect(x-35,132,70,50,'#21506a')+mid(x,164,s,white,19);
  for(let k=0;k<4;k++)g+=rect(559,109+k*25,86,22,'#2a5269')+dot(573,120+k*25,green,3)+line(585,120+k*25,633,120+k*25,pale);
  g+=mid(602,99,'IT · 80 MW',white,18)+rect(234,55,102,40,j===3?blue:amber)+mid(285,81,'Battery',ink,18)+text(348,81,j===3?'10 MW charging':Math.round(pack)+' MW out',j===3?blue:amber,17);
  g+=rect(376,212,157,38,'#18505b')+mid(455,237,'Cooling · 20 MW',white,16)+text(25,309,'Illustrative MW balance  ·  losses omitted',pale,17);
 }else if(name==='virginia'){
  const a=[['07:56:09','230 kV line opens'],['07:56:25–30','Reclosing attempts'],['07:56:33','2,970 MW transfer'],['07:57:40','1,099 MW more'],['Within 9 min','ACE within limit'],['Within 30 min','Customers return']][j];
  g+=text(25,36,'VIRGINIA     /     22 JUL 2026     /     EDT',green,17)+text(25,86,a[0],white,33)+text(25,124,a[1],amber,25);
  for(let i=0;i<6;i++){let y=42+i*44;if(i<5)g+=line(391,y,391,y+44,i<j?green:rail,3);g+=dot(391,y,i===j?amber:i<j?green:rail,i===j?8:5)+text(413,y+6,['Fault cleared','Repeated dips','Demand falls','Voltage rises','Balancing response','Return to grid'][i],i===j?amber:i<j?white:pale,18)}
  if(j<2){g+=line(28,193,324,193,rail);for(let i=0;i<(j===0?1:3);i++)g+=path('M'+(30+96*i)+' 193h27v47h19v-47h50',i<=Math.floor(3*t)?amber:rail,4);g+=text(26,283,j===0?'Initial dip · schematic':'Dip sequence · schematic',pale,17)}
  else if(j<4){g+=text(25,172,'Transfers off grid · MW',pale,17);for(let i=0;i<=j-2;i++){let w=[272,101][i]*(i===j-2?Math.min(1,t*2.1):1);g+=rect(25,190+44*i,w,28,i?amber:green)+text(33,211+44*i,['2,970','1,099'][i],ink,18)}}
  else{g+=text(25,177,'Zonal readings · MW',pale,18)+text(25,213,'17,448 − 13,579',white,28)+text(25,260,'= 3,869 MW',green,33)}
  g+=text(25,315,'Milestones only   ·   time intervals compressed   ·   preliminary findings',pale,16)
 }else if(name==='envelope'){
  const X=x=>80+x*260,Y=v=>265-169*v;
  g+=path('M80 265H119V205.85H145V180.5H210V129.8H600V112.9H640V79.1H340V62.2H80Z','#53c8b5',2,'#19555c');
  g+=line(80,35,80,265,pale)+line(80,265,640,265,pale)+line(80,Y(1),640,Y(1),pale,1);
  [0,.35,.5,.8,1,1.2].forEach(v=>g+=text(68,Y(v)+5,String(v),pale,15,'end'));[0,.25,.5,1,1.5,2].forEach(x=>g+=mid(X(x),286,x,pale,15));
  g+=text(22,25,'Voltage · pu',pale,17)+text(633,25,'ERCOT §2.15  /  Table A',green,18,'end')+mid(355,316,'Seconds from event start',white,17);
  const v=j===2?1.15:.65,d=j===2?.65:.3,tt=t*1.35;
  if(j){g+=path('M80 '+Y(1)+'V'+Y(v)+'H'+X(d)+'V'+Y(1)+'H'+X(1.35),amber,4)+dot(X(tt),Y(tt<d?v:1),white,7)+text(290,196,j===3?'Return clock':'Event duration',pale,17)+text(290,232,j===3?'+'+Math.max(0,tt-d).toFixed(2)+' s':d.toFixed(2)+' s at '+v+' pu',amber,26)}
  else g+=text(283,181,'Inside the shaded band',green,20)+text(283,210,'Remain connected',white,22);
 }else{
  g+=text(24,33,['CMLD · aggregation','PERC1 · one timer set','PERC2 · voltage zones','EMT · phase detail'][j],green,21);
  g+=line(34,150,160,150,pale,4)+dot(61,150,green,8)+mid(65,123,'Meter',white)+path('M160 150V86H232M160 150V226H232',pale,3)+rect(215,62,165,49,'#21506a')+mid(298,93,'Electronics',white)+rect(215,202,165,49,'#21506a')+mid(298,233,'Cooling',white);
  g+=line(412,247,646,247,rail)+line(412,69,412,247,rail);
  if(j<3){
   const plot=(delay,ramp,low,col)=>{const val=x=>x<.1?1:x<.23+delay?low:low+(1-low)*Math.min(1,(x-.23-delay)/ramp),y=x=>242-160*val(x);g+=path('M'+Array.from({length:161},(_,k)=>[412+k*1.45,y(k/160)].join(' ')).join('L'),col,3)+dot(412+232*t,y(t),col)};
   if(!j){g+=rect(441,116,46,130,green)+rect(504,210,46,36,blue)+rect(572,80,46,130,green)+rect(572,210,46,36,blue)+mid(464,268,'IT',pale,16)+mid(527,268,'Plant',pale,16)+mid(595,268,'Total',pale,16)}
   else {plot(.08,.23,.6,green);if(j===2)plot(.27,.32,.2,amber);g+=mid(530,268,'Time →',pale,16)}
   g+=text(413,55,j?'Electronic demand':'Grid demand',pale,16)
  }else{for(let k=0;k<3;k++)g+=path('M'+Array.from({length:220},(_,i)=>[413+i,159+Math.sin(i*.158+k*Math.PI*2/3-t*5)*(i>50&&i<138?32:73)].join(' ')).join('L'),[blue,green,amber][k],2.5);g+=mid(530,268,'Phase voltages',pale,16)}
  g+=text(24,310,['Sum each branch once at the meter.','A single recovery path for this test.','Compare ordinary (green) and deeper (gold) dips.','Resolve the fast waveform before comparing MW.'][j],white,18)
 }
 return g
}
if(typeof module!=='undefined')module.exports={steps,frame};
if(typeof document==='undefined')return;
document.querySelectorAll('.motion').forEach(box=>{
 const key=box.dataset.scene,list=steps[key],get=q=>box.querySelector(q),p=get('.motion-play'),s=get('input'),stepsUI=get('.motion-stops'),screen=get('svg'),words=get('p');
 let h,pos=0,j=-1;
 function stop(){cancelAnimationFrame(h);h=null;p.textContent=pos>=list.length?'Replay':'Play'}
 const buttons=list.map(([title],i)=>{const b=document.createElement('button');b.type='button';b.textContent=(i+1)+'  '+title;b.onclick=()=>{pos=i+.66;stop();draw(pos)};stepsUI.append(b);return b});
 function draw(v){pos=v;let i=Math.min(list.length-1,Math.floor(v));if(j!==i){j=i;buttons.forEach((b,q)=>b.setAttribute('aria-pressed',String(q===i)));words.textContent=list[i][1];screen.setAttribute('aria-label',list[i][0]+'. '+list[i][1])}
 screen.innerHTML=frame(key,i,v-i);s.value=1000*v/list.length;s.setAttribute('aria-valuetext',list[i][0])}
 s.oninput=()=>{draw(+s.value*list.length/1000);stop()};p.onclick=()=>{if(h){stop();return}if(pos>=list.length)pos=0;let mark=performance.now()-pos*7500;let last=-100;p.textContent='Pause';function tick(now){let v=Math.min(list.length,Math.max(0,(now-mark)/7500));if(now-last>55||v===list.length){draw(v);last=now}if(v<list.length)h=requestAnimationFrame(tick);else stop()}h=requestAnimationFrame(tick)};
 const zoom=document.createElement('button');zoom.textContent='Enlarge';zoom.type='button';zoom.setAttribute('aria-label','Enlarge diagram');get('.motion-bar').append(zoom);
 const holder=document.createElement('dialog');holder.className='big-motion';holder.setAttribute('aria-label','Expanded diagram');document.body.append(holder);const mark=document.createComment('Diagram');
 zoom.onclick=()=>{if(holder.open){holder.close();return}box.before(mark);holder.append(box);zoom.textContent='Close';zoom.setAttribute('aria-label','Close diagram');holder.showModal();zoom.focus()};
 holder.onclose=()=>{stop();mark.replaceWith(box);zoom.textContent='Enlarge';zoom.setAttribute('aria-label','Enlarge diagram');zoom.focus()};
 document.addEventListener('visibilitychange' ,()=>{if(document.hidden)stop()});draw(0)
});
})();
