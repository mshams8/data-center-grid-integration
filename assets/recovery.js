(()=>{
'use strict';
const $=s=>document.getElementById(s);
const records=JSON.parse($('records').textContent);
const need=80*.5/3.6;
const fmt=n=>n.toFixed(2),clock=t=>t.toFixed(1)+' s';
const events=[[0,'Fault'],[2,'Clearing'],[5,'Voltage back'],[105,'Full cooling'],[120,'Second dip'],[122,'Clearing 2'],[125,'Voltage back 2'],[155,'Charge ends']];
let tick=-10,repeat=0,branches=false,playing=false,frame=0,at=0,startTick=0;
let graph={};
const now=()=>records[repeat][tick+10];
const changed=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s};
const paths=['feed','rectifier','output','battery','cooler','charging'];
for(const name of paths){
 const moving=$(name).cloneNode();moving.id=name+'-pulse';moving.classList.add('pulse');$('lines').append(moving);
}
const setPath=(name,cls)=>{
 for(const suffix of ['','-pulse']){
  const obj=$(name+suffix);obj.classList.toggle('on',cls==='on');obj.classList.toggle('supply',cls==='supply');
 }
};
function chart(){
 const data=records[repeat],target=$('trace'),mode=$('window').value;
 const left=mode==='first'?-.2:mode==='second'?11.8:-1,right=mode==='first'?.9:mode==='second'?12.9:17;
 const w=Math.max(216,Math.round(target.clientWidth)),a=8,b=w-9;
 const x=t=>a+(b-a)*(t-left)/(right-left);
 const has=t=>t>=left&&t<=right;
 const fields=[['Voltage',1,'pu'],['Grid import',120,'MW'],['UPS grid input',80,'MW'],['IT demand',80,'MW'],['Cooling',20,'MW'],['Other charger',10,'MW'],['UPS reserve',25,'kWh']];
 const n=branches?7:2;
 const heights=[57,100,51,51,51,51,60];let top=mode==='all'?10:32;
 const spans=[];let svg='';
 const txt=(xx,yy,s,anchor='start',color='#2a4855',size=13,weight=550)=>'<text x="'+xx+'" y="'+yy+'" text-anchor="'+anchor+'" fill="'+color+'" font-size="'+size+'" font-weight="'+weight+'">'+s+'</text>';
 const line=(xx,yy,x2,y2,c,extra='')=>'<line x1="'+xx+'" x2="'+x2+'" y1="'+yy+'" y2="'+y2+'" stroke="'+c+'" '+extra+'/>';
 const active=events.filter(([k])=>has(k/10)&&(repeat||k<120||k>=155));
 if(mode!=='all')active.forEach(([k],i)=>{svg+=txt(x(k/10),15,['Fault','Cleared','Voltage back'][i],i===0?'end':i===2?'start':'middle','#354c57',w<315?10.5:12,600)});
 for(let j=1;j<=n;j++){
  const [name,peak,unit]=fields[j-1],h=heights[j-1],lo=top+22,hi=top+h-4,y=v=>hi-(hi-lo)*v/peak;
  const color=j<=2?'#006960':j===7?'#9c4b13':'#345e78';
  spans.push([lo,hi]);
  svg+=txt(a,top+12,name,'start','#18394a',13.5,650)+'<text id="val'+j+'" x="'+b+'" y="'+(top+12)+'" text-anchor="end" font-weight="700" font-size="14" fill="'+color+'"></text>';
  svg+=line(a,hi,b,hi,'#c5d8d5');
  if(j===2){
   svg+='<rect x="'+a+'" y="'+lo+'" width="'+(b-a)+'" height="'+(y(100)-lo)+'" fill="#ffefd9"/>';
   for(const [from,to] of (repeat?[[10.5,12],[12.5,15.5]]:[[10.5,15.5]])){
    if(to<=left||from>=right)continue;
    const x1=x(Math.max(from,left)),x2=x(Math.min(to,right));
    svg+='<rect x="'+x1+'" y="'+lo+'" width="'+(x2-x1)+'" height="'+(hi-lo)+'" fill="#ffd2ac" opacity=".62"/>';
   }
  }
  for(const [k] of active)svg+=line(x(k/10),lo,x(k/10),hi,'#748a90','stroke-dasharray="3 3"');
  let path='',last;
  for(const row of data){
   if(!has(row[0]))continue;
   const xx=x(row[0]),yy=y(row[j]);
   if(last===undefined)path='M'+xx+' '+yy;
   else path+=(j===7?' L'+xx+' '+yy:' H'+xx+' V'+yy);
   last=yy;
  }
  svg+='<path d="'+path+'" stroke="'+color+'" fill="none" stroke-width="2.4" stroke-linejoin="round"/>';
  if(j===2){
   svg+=line(a,y(100),b,y(100),'#a6410a','stroke-dasharray="6 4" stroke-width="1.5"');
  }
  if(j===7)svg+=line(a,y(need),b,y(need),'#a64411','stroke-dasharray="5 4"');
  top+=h;
 }
 let candidates=mode==='all'?[0,5,10,15]:mode==='first'?[0,.2,.5,.8]:[12,12.2,12.5,12.8];
 if(w<295&&mode!=='all')candidates=candidates.slice(0,3);
 for(const v of candidates)svg+=txt(x(v),top+13,v+' s','middle','#3e5964',12,500);
 svg+='<path id="cursor" fill="none" stroke="#132d42" stroke-width="1.65" d="'+spans.map(([l,h])=>'M0 '+l+'V'+h).join(' ')+'"/>';
 target.innerHTML='<svg role="img" aria-label="Time-aligned traces. Dashed lines mark events. Shaded intervals exceed 100 MW. Exact values follow the time control." viewBox="0 0 '+w+' '+(top+22)+'">'+svg+'</svg>';
 graph={x,has,n,fields};
}
function makeSteps(){
 $('steps').replaceChildren();
 for(const [k,label] of events){
  if(!repeat&&(k===122||k===125))continue;
  const button=document.createElement('button');button.type='button';button.dataset.time=k;
  button.innerHTML='<b>'+k/10+' s</b>'+(k===120&&!repeat?'Check reserve':label);
  button.onclick=()=>{seek(k,true);if($('network').getBoundingClientRect().top<0)$('network').scrollIntoView({block:'start'})};$('steps').append(button);
 }
}
function compare(){
 $('results').hidden=!branches;$('reserve-key').hidden=!branches;
 $('comparison').innerHTML=[['Before either dip · −1 s',records[0][0][7]],['One dip · 15.5 s',records[0][165][7]],['Two dips · 15.5 s',records[1][165][7]]].map(([name,e],i)=>
 '<article class="'+(e<need?'short':'')+'"><span>'+name+'</span><strong>'+fmt(e)+' kWh</strong><span>100 MW at the meter</span><b>'+(e>=need?'Yes · '+fmt(e-need)+' kWh spare':'No · '+fmt(need-e)+' kWh short')+'</b></article>').join('');
 $('conclusion').className='alert';
 changed('conclusion','After two dips the UPS has only 2.78 kWh left. That covers 0.125 s at 80 MW. A third 0.5 s interruption would leave an 8.33 kWh shortfall unless another source supplied the racks or IT demand fell.');
}
function refresh(){
 const [t,v,g,u,it,c,ch,e]=now();
 if(!graph.has(t)){$('window').value='all';chart()}
 const during=u===0,over=g>100;
 const leftSec=during?((t>=12?125:5)-tick)/10:0;
 const required=during?it*leftSec/3.6:need;
 const low=e+0.00005<required;
 $('balance').hidden=!branches;
 changed('sum',u+' + '+c+' + '+ch+' = '+g+' MW');
 const stage=t<0?'Normal operation':during?(v===.5?'Fault · UPS on battery':'Fault cleared · voltage recovering'):t<10.5?'Voltage restored · partial cooling':over?'Limit exceeded · 110 MW':'Charger stopped · 100 MW';
 changed('stage',repeat&&during&&t>=12?'Second dip · '+stage:stage);
 changed('two-times',t<.5?'Time from first fault':'Lab 39 clock '+clock(t-.5)+' · from first UPS return');
 $('time').value=tick;$('time').setAttribute('aria-valuetext',clock(t)+' from the first fault, '+g+' megawatts');
 changed('timestamp',clock(t));
 changed('numbers',clock(t)+' · '+v+' pu · '+g+' MW'+(branches?' · UPS reserve '+fmt(e)+' kWh':''));
 changed('source',during?'Battery → IT':'Grid → IT');$('source').classList.toggle('discharging',during);
 changed('s-grid',g+' MW');changed('s-voltage',v.toFixed(2)+' pu');
 for(const [id,val] of [['s-ups',u],['s-it',it],['s-cool',c],['s-charge',ch]])changed(id,branches||t<0?val+' MW':'—');
 changed('s-discharge',during?'80 MW':'');
 changed('s-reserve',branches||t<0?fmt(e)+' kWh':'—');
 $('s-grid').classList.toggle('danger',over);
 for(const id of ['s-reserve','ups-cell'])$(id).classList.toggle('danger',branches&&low);
 for(const [id,mw] of [['feed',g],['rectifier',u],['output',it],['cooler',c],['charging',ch]])setPath(id,mw?'on':'');
 setPath('battery',during?'supply':'');
 changed('s-desc',v+' per unit bus voltage. '+g+' MW from the grid. '+(during?'The UPS battery supplies IT.':'The grid supplies IT through the UPS.')+(branches?' UPS input draws '+u+' MW. IT draws '+it+' MW. Cooling draws '+c+' MW and the other charger draws '+ch+' MW. Usable UPS energy is '+fmt(e)+' kWh.':''));
 for(let j=1;j<=graph.n;j++)changed('val'+j,(j===7?fmt(e):now()[j])+' '+graph.fields[j-1][2]);
 $('cursor').setAttribute('transform','translate('+graph.x(t)+' 0)');
 let msg;
 if(t<0)msg='The grid supplies 80 MW to the racks through the UPS and 20 MW to cooling. The other charger is idle.';
 else if(during){
  msg=(t>=12?'The second dip stops UPS input and charging. Cooling still draws 20 MW.':'Only cooling draws grid power. The UPS battery supplies 80 MW to the racks.');
  if(branches)msg+=' To finish this dip, the UPS needs '+fmt(required)+' kWh for the remaining '+clock(leftSec)+'. It has '+fmt(e)+' kWh.';
 }else if(t<10.5)msg=branches?'The charger for the other battery draws 10 MW. That masks the 10 MW drop in cooling demand. UPS energy stays at 13.89 kWh.':'The meter is back at 100 MW. Which loads are drawing power?';
 else if(over)msg='Cooling is back at 20 MW. Pause the other charger to bring import down by 10 MW to the 100 MW limit.'+(repeat&&t>=12.5?' The UPS finished the second dip but lacks energy for a third.':'');
 else msg='The charging window ended. '+(repeat?'Only 2.78 kWh remains in the UPS. A third dip needs 11.11 kWh.':'The UPS still has 13.89 kWh, enough energy for a second dip. Try adding it.');
 changed('decision',msg);$('decision').classList.toggle('alert',over||low);
 const detail=repeat?'4.5 s over the limit · 40.28 kWh to the other battery. The second interruption pauses charging for 0.5 s.':'5 s over the limit · 41.67 kWh to the other battery. Charging overlaps full cooling from 10.5 to 15.5 s.';
 changed('exposure',branches?'Whole replay · '+detail:'Amber shading marks import above the 100 MW limit. Reveal the branches to see why demand rises.');
 $('exposure').classList.toggle('alert',branches);
 for(const b of $('steps').children){if(+b.dataset.time===tick)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')}
}
function draw(){
 $('show').textContent=branches?'Hide branch records':'Reveal branch records';$('show').setAttribute('aria-pressed',branches);
 $('repeat').textContent=repeat?'Remove second dip':'Add a second dip';$('repeat').setAttribute('aria-pressed',!!repeat);
 $('window').options[2].disabled=!repeat;
 $('download').href='trace-'+repeat+'.csv';
 makeSteps();chart();compare();refresh();
}
function announce(){changed('announce',$('stage').textContent+'. '+$('s-desc').textContent+' '+$('decision').textContent)}
function state(on){
 playing=on;document.body.classList.toggle('playing',playing);
 $('play').innerHTML=on?'<span aria-hidden="true">Ⅱ</span> Pause':'<span aria-hidden="true">▶</span> Play';
 $('play').setAttribute('aria-label',on?'Pause':'Play');
 cancelAnimationFrame(frame);
 if(on){startTick=tick;at=performance.now();frame=requestAnimationFrame(step)}
}
function step(ts){
 if(!playing)return;
 const next=Math.min(170,startTick+Math.floor(Math.max(0,ts-at)*Number($('speed').value)/100));
 if(next!==tick){if(tick===5)clearAnswer();tick=next;refresh()}
 if(tick>=170){state(false);announce()}else frame=requestAnimationFrame(step)
}
function seek(k,pause){
 if(pause)state(false);
 if(k!==5)clearAnswer();tick=k;refresh();announce();
}
$('play').onclick=()=>{if(playing){state(false);announce();return}
 if(tick===170)tick=-10;
 if(!branches){branches=true;draw()}else refresh();
 state(true);
};
function clearAnswer(){
 $('answer').hidden=true;
 for(const id of ['yes','no'])$(id).removeAttribute('aria-pressed');
}
function inspect(choice){
 state(false);clearAnswer();tick=5;
 $('window').value='first';branches=choice!==null;draw();
 if(choice!==null){
  $(choice).setAttribute('aria-pressed','true');
  $('answer').hidden=false;
  changed('answer',(choice==='no'?'Correct. ':'Check the branches. ')+'Before the dip, 80 + 20 + 0 = 100 MW. At 0.5 s, 80 + 10 + 10 = 100 MW. The meter alone cannot tell which loads recovered.');
 }
 announce();
 if($('network').getBoundingClientRect().top<0)$('network').scrollIntoView({block:'start'});
}
$('checkstart').onclick=()=>inspect(null);
for(const id of ['yes','no'])$(id).onclick=()=>inspect(id);
$('reset').onclick=()=>{clearAnswer();$('window').value='all';chart();seek(-10,true)};
$('speed').onchange=()=>{if(playing)state(true)};
$('time').oninput=e=>seek(+e.target.value,true);
$('repeat').onclick=()=>{clearAnswer();state(false);repeat=1-repeat;branches=true;tick=repeat?120:5;$('window').value='all';draw();announce()};
$('show').onclick=()=>{clearAnswer();state(false);branches=!branches;draw();announce()};
$('window').onchange=()=>{clearAnswer();state(false);tick=$('window').value==='first'?0:$('window').value==='second'?120:tick;chart();refresh();announce()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)state(false)});
draw();
let width=$('trace').clientWidth;
new ResizeObserver(()=>{const w=$('trace').clientWidth;if(w>0&&width!==w){width=w;chart();refresh()}}).observe($('trace'));
})();
