/* Synthetic teaching views. Power paths are derived from each live reference case.
   Playback advances through annotated stages. The time label gives physical time. */
(()=>{
'use strict';
const $=(s,base=document)=>base.querySelector(s);
const fmt=(n,d=2)=>String(+n.toFixed(d)), mw=v=>fmt(v)+' MW', pu=v=>fmt(v,3)+' pu';
const clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), near=(x,y)=>Math.abs(x-y)<1e-7;
const flow=v=>Math.abs(v)<1e-7?'idle':v<0?'out':'in';
const exchange=v=>flow(v)==='idle'?'No exchange':mw(Math.abs(v))+(v<0?' export':' import');
const ink='#153647',green='#006e64',amber='#9b480b',violet='#65429a',red='#a13623';
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function text(x,y,s,color=ink,size=15,w=620,align='middle'){
 return '<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" font-weight="'+w+'" text-anchor="'+align+'">'+esc(s)+'</text>';
}
const path=(d,color=ink,width=2,extra='')=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" fill="none" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
function node(x,y,name,value,kind='',w=106){
 const color=({in:green,out:amber,q:violet,bad:red,idle:'#556b77'})[kind]||ink;
 const bg=({in:'#e2f4ee',out:'#fcebd5',q:'#f0eafb',bad:'#ffe8e2',idle:'#f0f4f5'})[kind]||'#fff';
 return '<rect x="'+(x-w/2)+'" y="'+(y-25)+'" width="'+w+'" height="50" rx="7" fill="'+bg+'" stroke="'+color+'" stroke-width="1.3"/>'+text(x,y-5,name,color,14.3,630)+text(x,y+15,value,color,15,760);
}
function wire(x,y,a,b,k='in'){
 const c=({in:green,out:amber,q:violet,idle:'#8497a0',off:'#8497a0'})[k]||green,angle=Math.atan2(b-y,a-x)*180/Math.PI;
 const d='M'+x+' '+y+'L'+a+' '+b;
 if(k==='off'||k==='idle')return path(d,c,2,'stroke-dasharray="4 5"');
 return path(d,c,3.3)+path(d,'#fff',1.8,'class="pw-pulse" stroke-dasharray="3 15"')+
 '<path transform="translate('+a+' '+b+') rotate('+angle+')" d="M0 0L-10 -5V5Z" fill="'+c+'"/>';
}
const breaker=(x,y,on)=>'<g transform="translate('+x+' '+y+')">'+path(on?'M-11 0H11':'M-11 0L6 -13',on?green:red,3)+[-11,11].map(i=>'<circle cx="'+i+'" cy="0" r="3.3" stroke="'+(on?green:red)+'" stroke-width="2" fill="white"/>').join('')+'</g>';
function bus(x,a,b,ys){
 return path('M'+x+' '+a+'V'+b,ink,4)+ys.map(y=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="'+ink+'"/>').join('');
}
const clock=t=>fmt(t,4)+' s';
const step=(t,label,cut=false)=>({t,label,cut});
const snap=(label,i)=>step(i,label,true);
const under=(a,b)=>a<b-1e-7;
const data=(diagram,main,note,v,extra={})=>({diagram,main,note,v,...extra});
function upsDiagram(g,u,it,c,q,b,kind='BESS'){
 const charging=kind!=='No BESS';
 return bus(125,28,charging?229:193,charging?[48,174,222]:[48,174])+
 wire(102,48,125,48,flow(g))+wire(125,48,155,48,flow(u))+wire(249,48,274,48,flow(it))+
 wire(202,88,202,73,b>1e-7?'out':'idle')+
 wire(125,174,258,174,flow(c))+(charging?wire(125,222,258,222,flow(q)):'')+
 node(53,48,'Grid meter',mw(g),'in',98)+node(202,48,'UPS','In '+mw(u),u?'in':'',94)+node(320,48,'IT racks',mw(it),'',90)+
 node(202,113,'UPS battery',mw(b),b>1e-7?'out':'idle',108)+
 (!charging?text(311,117,b>1e-7?'Discharge':'Idle',b>1e-7?amber:ink,14):'')+text(38,113,'AC bus',ink,14,600,'start')+path('M96 109H120','#91a7aa',1.5)+
 node(312,174,'Cooling',mw(c),'in',108)+
 (charging?node(312,232,kind,mw(q),flow(q),108)+text(188,210,q?'Charge':'Idle',q?green:ink,14)+text(311,117,b?'Discharge':'Idle',b?amber:ink,14):'');
}
function upsState(t,u,c,q,it,kind,msg,extra={}){
 const b=it-u,g=u+c+q;
 return data(upsDiagram(g,u,it,c,q,b,kind),mw(g)+' at the meter',msg,g,{balance:'Meter · '+fmt(u)+' UPS input + '+fmt(c)+' cooling'+(kind==='No BESS'?'':' + '+fmt(q)+' charging')+' = '+mw(g),battery:b,u,c,q,it,...extra});
}
function trains(p,r){
 const mode=['AC–DC–AC','Direct AC','Bypass'][p.mode],dip=!!p.dip,draw=r.grid_MW,stored=r.battery_MW,total=r.IT_served_MW;
 const how=!r.live_trains?'All IT paths are isolated. No battery can reach the racks.':stored?(p.mode===1?'Each available standby UPS transfers its load to the battery inverter.':'The rectifiers stop drawing power. The batteries feed the inverters.'):[ 'Each connected UPS converts AC to DC and back to AC.','The standby UPS passes acceptable AC directly to the racks.','The bypass source is assumed acceptable even during the dip. The racks depend on that source.'][p.mode];
 return {title:'Which path supplies the racks?',legend:(p.dual?'A and B feed the same rack load. ':'Only train A is installed. ')+'A closed switch means available. Gray dashes mean no power flow.',info:'Follow the selected configuration.  Each available train can carry 80 MW. Isolation removes its bypass too. Gray wiring can remain energized. This snapshot excludes switching delays and battery duration.',steps:['Source','Train A',...(p.dual?['Train B']:[]),'Racks'].map(snap),discrete:true,
 frame(t,i){
 const ys=p.dual?[67,211]:[104],co=Number(p.cooling);
 let d=bus(106,35,346,[...ys,338])+wire(91,67,106,67,flow(draw))+node(46,67,'Meter',mw(draw),flow(draw),88);
 d+=wire(106,338,244,338,flow(co))+node(306,338,'Cooling',mw(co),flow(co),124);
 if(ys.length===1)d+=path('M106 67V104',ink,4);
 for(const [j,y]of ys.entries()){
  const live=!!j||!p.outage,on=live&&!stored,bat=live&&stored>0,v=live?r.IT_per_live_train_MW:0;
  const bypass=live&&p.mode===2,src=live?(bat?'Inverter':bypass?'Bypassed':mode):'Isolated';
  const bywire=bypass?path('M145 '+y+'H154v-35H280v35',green,3)+wire(280,y-13,280,y):'';
  d+='<g opacity="'+(i&&i<ys.length+1&&i!==j+1?.72:1)+'">'+wire(106,y,123,y,on?'in':'idle')+breaker(134,y,live)+(bypass?'':wire(145,y,166,y,on?'in':'idle'))+bywire+
  wire(bypass?280:266,y,294,y,live?(bat?'out':'in'):'idle')+node(216,y,'UPS '+(j?'B':'A'),src,live&&!bypass?(bat?'out':'in'):'idle',100)+
  node(331,y,'IT '+(j?'B':'A'),mw(v),live?'':'idle',73)+wire(216,y+46,216,y+25,bat?'out':'idle')+
  node(216,y+70,'Battery',mw(bat?v:0),bat?'out':'idle',100)+'</g>';
 }
 let note=i===0?(dip?'Dip selected. ':'Normal voltage. ')+how:i>ys.length?(total?'The racks receive '+mw(total)+' from '+(r.live_trains===1?'one train.':'two trains sharing equally.')+' Cooling has a separate grid branch.':'The racks have no supply path. Only the cooling branch remains connected.'):i===1&&p.outage?'A is isolated, including its bypass. '+(p.dual?'B takes the full 80 MW rack load.':'There is no second supply path.'):'Train '+(i===1?'A':'B')+' supplies '+mw(r.IT_per_live_train_MW)+'. '+how;
 return data(d,mw(draw)+' import · '+mw(total)+' IT',note,draw,{battery:stored,it:total,balance:'Grid · '+fmt(draw-co)+' IT + '+fmt(co)+' cooling = '+mw(draw),tag:'Racks · '+fmt(draw-co)+' grid + '+fmt(stored)+' battery = '+mw(total),detail:'Unserved IT · '+mw(r.IT_unserved_MW)});
 },height:370};
}
function dipStudy(p,r,cedar=false){
 const it=cedar?p.rackMW:80,c=cedar?p.cooling_remains_grid_fed_MW:20,d=p.duration_ms/1000,retained=r.UPS_input_MW,b=it-retained,sec=r.recovery_s;
 const start=-d,points=[step(start-.12,'Normal'),step(start,'Dip starts',true),step(0,'Voltage back')];
 if(sec>0)points.push(step(sec/2,'Mid-ramp'),step(sec,'Restored'));
 return {title:cedar?'Cedar · UPS ride-through':'How long does the UPS battery supply IT?',timed:true,steps:points,height:208,unit:'MW',ref:it+c,
 legend:'The UPS battery covers any IT shortfall. The cooling load stays on the grid.',info:'Time zero marks voltage restoration. The current ceiling and command use the same UPS base at unity power factor. Cooling is held constant by assumption.'+(cedar?' The separate site BESS is idle.':''),
 frame(t){
 const fault=t>=start&&t<0,u=t<start?it:fault?retained:sec?retained+b*clip(t/sec):it;
 const elapsed=clip(t,0,sec),energy=b*(clip(t-start,0,d)+elapsed*(1-(sec?elapsed/sec:0)/2))/3.6;
 const cmd=cedar?p.UPS_input_current_command_pu:p.command_pu,lim=cedar?p.UPS_input_current_ceiling_pu:p.limit_pu;
 const msg=t<start?'Watch the meter and the racks separately. The voltage dip starts before time zero.':fault?'At '+pu(p.voltage_pu)+', the '+pu(lim)+' current limit permits '+mw(r.ceiling_MW)+'. The '+pu(cmd)+' command and IT demand give '+mw(u)+' of input.':under(u,it)?'Voltage is back. Input rises at '+mw(p.ramp_MW_s)+'/s, so the UPS battery still delivers '+mw(it-u)+'.':b?'The ramp is complete. The battery supplied energy through the dip and the ramp. Later recharge is excluded.':'Full input was retained. The battery did not discharge.';
 const rampEnergy=b*sec/7.2;
 return upsState(t,u,c,0,it,'No BESS',msg,{energy,tag:'IT · '+fmt(u)+' grid + '+fmt(it-u)+' battery = '+mw(it),detail:'<strong>'+fmt(energy)+' kWh used</strong> since dip onset'+(t>=0?'<div>Whole event · '+fmt(b*d/3.6)+' kWh dip + '+fmt(rampEnergy)+' kWh ramp</div>':'')});
 }};
}
function recovery(p,r){
 const gap=80-p.retained_MW,hold=p.hold_s,ramp=p.return_s,cap=Math.min(gap,p.charge_MW),finish=.2+hold+ramp;
 // The two samples at the same time encode the last charging MW and then zero charging.
 const stopPoint=r.series.find(([s,v],i)=>i>2&&s>=.2&&s===r.series[i-1][0]&&v<r.series[i-1][1]-1e-8);
 const stop=stopPoint?stopPoint[0]:finish;
 const flat=gap?hold+ramp*(1-cap/gap):hold;
 const points=[step(-.3,'Normal'),step(0,'Dip',true),step(.2,'Cleared',true)];
 if(hold&&gap)points.push(step(.2+hold,'UPS ramp'));
 if(stopPoint){const k=points.find(e=>near(e.t,stop));if(k)k.t=stop;points.push(step(stop,'Room used',true));}
 if(gap&&!near(stop,.2+hold+ramp/2))points.push(step(.2+hold+ramp/2,'Mid-ramp'));
 points.push(step(finish,gap?'UPS back':'End'));
 return {title:'Why do the batteries work in opposite directions?',steps:merge(points),height:265,unit:'MW',twoStores:true,
 legend:'The UPS protects IT. The site BESS can restore grid demand by charging from the AC bus. Gray dashes mean zero power.',
 traceName:'Meter · solid with site control · dashed without',
 info:'This example assumes a 100 MW import target after clearance. Try “No separate battery”, then “Little charging room”. Watch the meter while IT stays at 80 MW. Later UPS recharge is outside this replay.',
 frame(t){
 const post=clip(t-.2,0,hold+ramp),elapsed=clip(post-hold,0,ramp);
 const b=t<0||t>=finish?0:gap*(1-elapsed/ramp),u=80-b;
 const q=t>=.2&&t<stop&&p.room_kWh>0?Math.min(b,cap):0;
 const delivered=gap*(clip(t,0,.2)+Math.min(post,hold)+elapsed*(1-elapsed/(2*ramp)))/3.6;
 const ts=Math.min(post,stop-.2),tail=gap*(1-clip((ts-hold)/ramp));
 const absorbed=Math.min(p.room_kWh,(cap*Math.min(ts,flat)+Math.max(0,ts-flat)*(cap+tail)/2)/3.6);
 const note=t<0?'The grid supplies 80 MW to the racks through the UPS and 20 MW to cooling. Both batteries are idle.':
 !gap?'The UPS keeps its full grid input. Neither battery needs to act.':
 t<.2?'The UPS battery supplies the missing '+mw(b)+' to keep IT online. The site battery waits for voltage recovery.':
 !b?'The grid again supplies all the IT load. The UPS still needs recharging. '+(absorbed>0?'The site battery stored energy separately and started charging only after the dip.':'The site battery absorbed no energy.'):
 q>0?'The UPS battery keeps IT at 80 MW. The site battery draws power from the grid to '+(near(q,b)?'restore demand to 100 MW.':'raise demand toward 100 MW. Its charging limit leaves a '+mw(b-q)+' gap.')+' This does not recharge the UPS.':
 !cap?'Site charging is off. The grid sees only the UPS input and cooling. The UPS battery still supplies the missing IT power.':
 !p.room_kWh?'The site battery has no room to charge. The UPS battery can still supply IT.':
 'The site battery has used its available charging room. Import drops again even though IT stays at 80 MW.';
 return upsState(t,u,20,q,80,'Site BESS',note,{
 alt:u+20,delivered,absorbed,
 balance:'Grid draw · '+fmt(u)+' UPS input + 20 cooling + '+fmt(q)+' site charging = '+mw(u+20+q),
 tag:'IT supply · '+fmt(u)+' grid + '+fmt(b)+' UPS battery = 80 MW',
 detail:'<strong>Without site charging · '+mw(u+20)+'</strong><div>Energy since the dip'+(t===.2&&q?' · charging starts now':'')+'</div><div>UPS battery delivered <b>'+fmt(delivered)+' kWh</b></div><div>Site battery absorbed <b>'+fmt(absorbed)+' kWh</b></div>'});
 }};
}

function merge(a){
 const out=[];
 for(const x of a.sort((a,b)=>a.t-b.t)){
 const last=out.at(-1);if(last&&near(last.t,x.t)){last.label+=' / '+x.label;last.cut=last.cut||x.cut}else out.push(x);
 }return out;
}
function shared(p,r){
 const stop=r.metrics['Battery duration (s)'],L=p.load_start,G=p.gen_start,B=p.battery_MW;
 const exact=n=>Math.abs(n)<1e-8?0:n;
 const dec=n=>Math.abs(n)>1e-8&&Math.abs(n)<.005?fmt(n,6):fmt(n);
 const sign=n=>(n<0?'−':n>0?'+':'')+dec(Math.abs(n));
 const initial=p.load_drop&&p.gen_drop?'Both drop':p.load_drop?'Load drops':p.gen_drop?'Gen. drops':stop?'Battery starts':'Start';
 const events=[step(-1,'Before'),step(0,initial,true),step(20,'End')];
 if(p.load_drop)events.push(step(L,'Load ramps'),step(L+5,'Load back'));
 if(p.gen_drop)events.push(step(G,'Gen. ramps'),step(G+5,'Gen. back'));
 const capped=stop>0&&near(Math.abs(B)*stop/3.6,p.room_kWh);
 if(stop)events.push(step(stop,B>0?'Charge ends':'Discharge ends',true));
 // Repeated timestamps are jumps. Interpolate only between distinct samples.
 for(let j=1;j<r.series.length;j++){
  const [a,v]=r.series[j-1],[b,w]=r.series[j];
  if(b>a&&v*w<0)events.push(step(a-v*(b-a)/(w-v),'Zero net MW'));
 }
 const steps=merge(events);
 function state(t){
  const load=exact(100-(t<0?0:p.load_drop*(1-clip((t-L)/5)))),gen=exact(60-(t<0?0:p.gen_drop*(1-clip((t-G)/5))));
  const b=t>=0&&t<stop?B:0,g=exact(load-gen+b);
  return {load,gen,b,g};
 }
 for(const e of steps)if(state(e.t).g===0&&!e.label.includes('Zero net MW'))e.label+=' · 0 MW';
 const beforeStop=state(stop).g+B;
 const reason=capped?'The AC energy budget runs out':'The command timer expires';
 const outcome=g=>g===0?'zero net flow':dec(Math.abs(g))+' MW '+(g<0?'export':'import');
 const summary=stop?reason+' at '+clock(stop)+'. '+(capped?'At '+mw(Math.abs(B))+', '+fmt(p.room_kWh)+' kWh lasts '+clock(stop)+'. ':'')+'When '+(B>0?'charging':'discharging')+' stops, the meter changes from '+outcome(beforeStop)+' to '+outcome(state(stop).g)+'.':'The battery stays idle. Compare demand with onsite generation.';
 return {title:'When does power reverse at the meter?',height:258,steps,unit:'MW',ref:0,signed:true,traceName:'Net import',legend:'Grid on the left · campus on the right · gray means no flow',
 info:'Positive MW means import. Negative MW means export. Losses occur at 0 s. Each selected return takes five seconds from its start time. This lossless balance assumes the site stays connected. Check export permission, protection and equipment limits separately.',
 frame(t){
 const {load,gen,b,g}=state(t),used=Math.abs(B)*clip(t,0,stop)/3.6;
 const color=g<0?amber:g>0?green:ink;
 const d=bus(173,28,230,[45,130,216])+
 node(58,130,'Grid meter',sign(g)+' MW',flow(g),112)+
 (g<0?wire(173,130,114,130,'out'):wire(114,130,173,130,flow(g)))+
 wire(173,45,238,45,flow(load))+node(302,45,'Demand',mw(load),flow(load),126)+
 wire(238,130,173,130,gen?'out':'idle')+node(302,130,'Generator',mw(gen),gen?'out':'idle',126)+
 (b<0?wire(238,216,173,216,'out'):wire(173,216,238,216,flow(b)))+
 node(302,216,b<0?'Discharging':b>0?'Charging':'Battery idle',mw(Math.abs(b)),flow(b),126)+
 text(83,65,g<0?'EXPORT':g>0?'IMPORT':'BALANCED',color,17,780)+
 (g===0?text(83,91,'No grid exchange',ink,14):path(g<0?'M142 85H25M40 75L25 85L40 95':'M25 85H142M127 75L142 85L127 95',color,5))+
 text(83,181,g<0?'Campus to grid':g>0?'Grid to campus':'Zero at meter',color,15,700);
 let note;
 if(t<0)note='The grid supplies the 40 MW gap. At 0 s, will the campus import, export or balance? Check the battery command too.';
 else if(g===0)note=load+Math.max(0,b)>0?(b===0?'The generator supplies all '+mw(load)+' of demand. ':'Local supply and demand balance. ')+'The site stays connected. Zero net exchange does not mean the equipment is off.':'Supply and demand are both zero. A meter reading alone cannot establish breaker status.';
 else if(near(t,0))note=(p.load_drop===p.gen_drop&&p.load_drop?'The equal losses cancel at the meter. ':'')+
  (b>0?'Charging absorbs '+mw(b)+'. Without it the meter would show '+outcome(exact(load-gen))+'.':b<0?'Discharging supplies '+mw(-b)+' to the bus. Without it the meter would show '+outcome(exact(load-gen))+'.':g<0?'The remaining generation exceeds site demand. Power flows out to the grid.':'The grid supplies the remaining deficit. Compare the return times.');
 else if(stop&&near(t,stop))note=summary;
 else if(b)note=(b>0?'Charging increases net import. ':'Discharging reduces net import. ')+ (capped?'At '+mw(Math.abs(b))+', '+fmt(p.room_kWh)+' kWh × 3.6 ÷ '+mw(Math.abs(b))+' = '+clock(stop)+'.':'The command ends at '+clock(stop)+' before the energy budget runs out.');
 else if(g<0)note='The generator supplies the site and sends '+mw(-g)+' to the grid.'+(t>=L&&t<L+5&&p.load_drop?' Watch demand rise as the load returns.':'');
 else if(near(g,40)&&near(load,100)&&near(gen,60))note='Both branches are back at their starting values. Use the peak export and peak import to check both directions.';
 else note='Demand exceeds generation. The grid supplies the difference. Compare the two return ramps.';
 const equation=dec(load)+' − '+dec(gen)+(b<0?' − ':' + ')+dec(Math.abs(b))+' = '+sign(g)+' MW';
 return data(d,g===0?'0 MW · balanced':outcome(g),note,g,{load,gen,battery:b,balance:equation,tag:stop?'Battery AC energy used · '+fmt(used)+' / '+fmt(p.room_kWh)+' kWh':'Battery idle · no energy exchanged',energy:used});
 }};
}

function headroom(p,r){
 const online=p.onsite_MW>0,L=p.limit_MW,other=p.other_MW;
 const cases=online?['Before trip','After trip',...(p.secure_MW?['With relief']:[])]:['Base case','No trip'];
 return {traceName:'Path loading',title:'Will the shared path overload?',height:253,steps:cases.map(snap),discrete:true,ref:L,unit:'MW',
 legend:'The path carries other demand plus campus import. Onsite generation serves the campus first.',info:'Compare independent planning snapshots. The unrelieved case tests the loss without corrective credit. No overload duration or switching delay is assumed. Export is excluded.',
 frame(t,i){
 const lost=online&&i>0,onsite=lost?0:Math.min(p.campus_MW,p.onsite_MW),cut=lost&&i===2?Math.min(p.campus_MW,p.secure_MW):0;
 const campus=p.campus_MW-cut,imp=campus-onsite,net=other+imp,gap=Math.max(0,net-L);
 const d=node(53,50,'Supply',mw(net),gap?'bad':'in',102)+wire(104,50,206,50,flow(net))+text(155,27,'Limit '+fmt(L),gap?red:ink,14)+
 bus(206,33,151,[50,136])+wire(206,50,245,50,flow(other))+node(305,50,'Others',mw(other),'',120)+
 wire(206,136,245,136,flow(imp))+node(305,136,'Campus',mw(campus),'',120)+
 text(152,112,mw(imp)+' in',green,14)+node(63,213,'Onsite',mw(onsite),onsite?'out':'idle',118)+
 wire(122,213,167,213,onsite?'out':'idle')+breaker(178,213,onsite>0)+wire(189,213,305,213,onsite?'out':'idle')+wire(305,213,305,161,onsite?'out':'idle')+text(245,237,lost?'Tripped':onsite?'Online':'Offline',onsite?amber:ink);
 return data(d,mw(net)+' on a '+mw(L)+' path',!online?'No generator is online, so trip-dependent relief gets no credit.':!lost?'Generation offsets campus demand locally. The grid sees only the remaining import.':i===1?'Losing '+mw(Math.min(p.campus_MW,p.onsite_MW))+' onsite raises import by the same amount.'+(gap?' At least '+mw(gap)+' of path relief is needed.':' The path stays within its limit.'):'Demand falls by '+mw(cut)+'. '+(gap?'This still leaves '+mw(gap)+' above the path limit.':'Check that relief can act in time and last long enough.'),net,{balance:fmt(other)+' other + '+fmt(imp)+' campus = '+mw(net),tag:gap?mw(gap)+' over limit':net===L?'At limit · no spare capacity':mw(L-net)+' spare',bad:gap>0,imp});
 }};
}
function circle(P,Q,R,name,allocation=false){
 const x=22,y=107,s=83/(R||1),a=x+P*s,b=y-Q*s;
 return '<svg class="pw-circle" viewBox="0 0 300 134" role="img" aria-label="'+esc(name+' · '+mw(P)+' active, '+fmt(Q)+' MVAr '+(allocation?'allocated':'available')+' at '+fmt(R)+' MVA')+'">'+
 path('M22 13V107H115','#657782',1.5)+path('M22 24A83 83 0 0 1 105 107',violet,2.4)+
 path('M22 107H'+a,green,4)+path('M'+a+' 107V'+b,violet,3,'stroke-dasharray="4 4"')+
 '<circle cx="'+a+'" cy="'+b+'" r="4.2" fill="'+ink+'"/>'+text(20,14,'Q',violet,12)+text(115,123,'P',green,12)+
 text(130,38,name,ink,14,680,'start')+text(130,66,mw(P)+' active',green,14,670,'start')+text(130,91,fmt(Q)+(allocation?' MVAr allocated':' MVAr spare'),violet,13,670,'start')+text(130,116,fmt(R)+' MVA limit',ink,13,560,'start')+'</svg>';
}
function converter(p,r){
 const delay=p.delay_ms/1000,end=delay+r.supply_s,R=r.capability_MVA;
 const steps=[step(0,'Request')];
 if(delay>0&&delay<p.window_s)steps.push(step(delay,'Delay ends',true));
 if(r.supply_s>0&&end<p.window_s-1e-8)steps.push(step(end,'Energy used',true));
 steps.push(step(p.window_s,'Window end'));
 return {traceName:'Active delivery',title:'How much reactive support is available?',timed:true,legend:'Arrows show active power only. The capability circle shows the remaining reactive margin.',steps:merge(steps),unit:'MW',height:213,ref:p.request_MW,info:'The request is for active power. The purple arc is the converter limit at this voltage. Available MVAr need a control command to become an injection. The final reading is just before the window closes.',
 frame(t){
 const on=!p.device&&t>=delay&&r.supply_s>0&&(t<end||(near(t,p.window_s)&&near(end,t))),P=on?r.active_MW:0,Q=Math.sqrt(Math.max(0,R*R-P*P)),e=clip(t-delay,0,r.supply_s)*r.active_MW/3600;
 let d=node(58,49,'Grid bus',pu(p.voltage_pu),'',108)+bus(151,25,77,[49])+wire(151,49,112,49,flow(P))+
 wire(242,49,151,49,flow(P))+node(303,49,p.device?'STATCOM':'BESS',mw(P),flow(P),120)+
 path('M12 94H358','#c2d5d5',1)+text(185,117,fmt(p.rating_MVA)+' MVA × '+pu(p.voltage_pu)+' = '+fmt(R)+' MVA',ink,14)+text(94,151,'MW requested',ink,14)+text(94,176,mw(p.request_MW),ink,17,720)+text(273,151,'Q available',violet,14)+text(273,176,fmt(Q)+' MVAr',violet,17,720);
 return data(d,mw(P)+' delivered',p.device?'A conventional STATCOM can supply reactive current. It has no active energy source in this model.':t<delay?'The request is active. The converter is still within its response delay.':on?(p.priority?'Reactive priority reserves 80% of the current. ':'')+(under(P,p.request_MW)?'The current limit leaves a '+mw(p.request_MW-P)+' shortfall.':'The requested MW fit within the current limit.')+' Available MVAr are unused capability.':!p.request_MW?'No active power was requested.':!p.usable_MWh?'No stored energy is available.':r.supply_s?'Usable battery energy ran out. The grid no longer receives active power.':'The response cannot start within this window.',P,{balance:fmt(e,4)+' MWh delivered · '+fmt(Q)+' MVAr available',tag:'Active request · '+mw(p.request_MW)+' for '+fmt(p.window_s)+' s',energy:e,Q,detail:circle(P,Q,R,'Current limit')});
 }};
}
function retain(p,r){
 const dur=p.duration_ms/1000,ret=r.metrics['Campus during dip (MW)']-20,v=Math.min(1,p.voltage_pu+p.support_pu);
 return {timed:true,traceName:'Meter · solid retained · dashed cessation',title:'Hold input or cease drawing power?',steps:[step(-.1,'Before'),step(0,'Dip',true),step(dur,'Clearing'),step(dur+p.return_s/2,'Ramp'),step(dur+p.return_s,'Back')],height:208,unit:'MW',
 legend:'The UPS input and cooling appear at the meter. The battery supplies the rest of the 80 MW rack load.',info:'Time zero is dip onset. Compare the solid trace with full cessation (dashed). The voltage uplift is an input assumption. The UPS current ceiling is on an 80 MVA base.',
 frame(t){
 const f=t<0?1:clip((t-dur)/p.return_s),u=ret+(80-ret)*f,alt=20+80*f,during=t>=0&&t<dur;
 const ip=u/80/(during?v:1),iq=during?p.reactive_pu:0,I=Math.hypot(ip,iq);
 const msg=during?'At '+pu(v)+', '+pu(ip)+' active and '+pu(iq)+' reactive current share the limit. '+(iq?'Reserving reactive current reduces active headroom.':'All available current can serve active power.') :t<0?'Both strategies keep 80 MW of IT online. Compare the meter and the battery during the dip.':f<1?'Voltage has recovered. With cessation, the battery would still supply '+mw(100-alt)+'. Both strategies have the same ramp duration.':'Both cases reach 100 MW. Retaining input saves '+fmt(r.metrics['Cessation duty (kWh)']-r.metrics['Battery duty (kWh)'])+' kWh of UPS battery energy.';
 return upsState(t,u,20,0,80,'No BESS',msg,{alt,tag:'UPS current · '+pu(I)+' of '+pu(p.current_pu),current:I,detail:'<strong>With cessation · '+mw(alt)+' at meter</strong><div>UPS battery · '+mw(80-u)+' retained case vs '+mw(100-alt)+' cessation</div>'+circle(u,iq*80*(during?v:1),p.current_pu*80*(during?v:1),'UPS allocation',true)});
 }};
}
function source(p,r){
 return {timed:true,traceName:'PCC solid · source purple',title:'Source voltage versus campus voltage',height:236,steps:merge([step(0,'Start'),step(.4,'Source back'),step(p.return_s,'Full current'),step(1,'Check target'),step(2,'End')]),ref:p.threshold_pu,unit:'pu',legend:'The source feeds the load through reactance X. The connection point (PCC) is the bus beside the load.',info:'Balanced phasor snapshots. Active current is aligned with the local voltage phasor. A separate device injects reactive current. This screen excludes saturation, controls and switching transients.',
 frame(t){
 const x=1/p.strength,E=.85+.15*clip(t/.4),ip=.2+.8*clip(t/p.return_s),iq=p.support_pu,v=Math.sqrt(E*E-(x*ip)**2)+x*iq;
 const d=node(54,54,'Source E',pu(E),'',104)+wire(106,54,131,54)+path('M131 54q10 -30 20 0q10 -30 20 0q10 -30 20 0q10 -30 20 0',ink,2.4)+text(171,21,'X = '+fmt(x,3)+' pu',ink,14)+wire(211,54,243,54)+bus(243,36,192,[54,166])+
 wire(243,54,263,54)+node(314,54,'Load Ip',pu(ip),'in',101)+text(230,111,'PCC '+fmt(v,4)+' pu',green,17,740,'end')+
 node(70,166,'Support Iq',pu(iq),'q',133)+wire(137,166,243,166,iq?'q':'idle')+text(180,222,'Reactive current support',violet,14);
 const delta=r.metrics['Margin at 1 s (pu)'],at=r.metrics['At 1 s (pu)'];
 const note=t<.4?'Voltage at the source recovers in 0.4 s. Watch both voltage traces as active current returns.':t<1?'The source is back at 1 pu. Returning load current increases the voltage drop across X. Reactive support can raise the PCC voltage.':'Compare the PCC reading at 1 s with the chosen target. '+(iq?'Reactive injection adds '+fmt(x*iq,4)+' pu to the unsupported voltage in this model.':'Try reactive support and compare the one-second margin.');
 return data(d,fmt(v,4)+' pu at the PCC',note,v,{alt:E,balance:'Source '+pu(E)+' · load current '+pu(ip),bad:t>=1&&delta<0,tag:'Target at 1 s · '+pu(p.threshold_pu),detail:t>=1?'<strong>At 1 s · '+fmt(at,4)+' pu</strong><div>'+ (Math.abs(delta)<1e-9?'At target':(Math.abs(delta)<.0001?'Less than 0.0001':fmt(Math.abs(delta),4))+' pu '+(delta<0?'below':'above')+' target')+'</div>':''});
 }};
}

function cedar(C,mode){
 const {network:n,power_base:p,dip:d,BESS:b,contingency_window:w}=C;
 const load=p.IT_MW+p.cooling_MW,unit=n.transformer_MVA_each*p.power_factor,normal=n.corridor_intact_MW;
 if(mode==='dip'){
 const room=p.UPS_input_MVA*d.voltage_pu,retained=room*Math.min(d.UPS_input_current_command_pu,d.UPS_input_current_ceiling_pu);
 const view=dipStudy({...d,ramp_MW_s:d.recovery_MW_per_s,duration_ms:d.duration_s*1000,rackMW:p.IT_MW},{UPS_input_MW:retained,recovery_s:(p.IT_MW-retained)/d.recovery_MW_per_s,ceiling_MW:room*d.UPS_input_current_ceiling_pu},true);
 view.info+=' Peak battery duty is '+mw(p.IT_MW-retained)+' against '+mw(d.UPS_battery_peak_MW)+' available. Compare the event energy with '+d.UPS_usable_energy_MWh+' MWh separately. The imposed 60 MW cooling demand would need twice its nominal current at half voltage and unchanged power factor. Verify drive capability.';
 return view;
 }
 const span=b.sustained_response_h,usable=b.nameplate_MWh*(b.initial_SOC_percent-b.reserve_SOC_percent)/100*b.one_way_discharge_efficiency,shift=b.available_workload_shift_MW;
 if(mode==='return'){
 const rec=C.recovery_sensitivity,work=shift*span*rec.return_energy_ratio,repay=work/rec.return_duration_h,
  energy=usable/b.one_way_discharge_efficiency/rec.charge_efficiency,rate=rec.AC_charge_limit_MW,hours=energy/rate;
 const base=C.after_MW;
 return {title:'Cedar · can work and charging return together?',unit:'MW',ref:load,traceName:'Import',legend:'The requested service is 300 MW. The restored corridor can carry 360 MW.',discrete:true,steps:['Base','19:00','21:00','Charge ends'].map(snap),height:244,info:'Separate sensitivity. The corridor and both transformers are restored at 19:00. Assume 80 MWh of deferred work and the full usable BESS swing. This simultaneous restart tests the thermal margin. Check the agreed import limit before scheduling it.',
 frame(t,i){
 const q=i===1||i===2?rate:0,added=i===1?repay:0,g=base+added+q;
 const diag=bus(146,22,222,[42,120,200])+node(59,120,'Grid meter',mw(g),g>load?'bad':'in',115)+wire(116,120,146,120)+
 wire(146,42,228,42)+node(296,42,'Base load',mw(base),'',135)+wire(146,120,228,120,flow(added))+node(296,120,'Work return',mw(added),flow(added),135)+
 wire(146,200,228,200,flow(q))+node(296,200,'BESS charge',mw(q),flow(q),135);
 return data(diag,mw(g)+' import',['Compare the evening baseline with the combined restart.','The peak fits the corridor but exceeds the service request. With a 300 MW cap, delay charging until 21:00. Import then reaches 290 MW and falls to 255 MW at 22:00. Reserve returns around 23:06.','In the simultaneous case, work ends. Charging continues for about '+fmt((hours-rec.return_duration_h)*60,1)+' more minutes.','Charging needs '+fmt(energy)+' MWh AC over '+fmt(hours,3)+' hours. Check the next call before offering another dispatch.'][i],g,{bad:g>load,balance:fmt(base)+' base + '+fmt(added)+' work + '+fmt(q)+' charge = '+mw(g),tag:g>load?mw(g-load)+' over requested service':mw(load-g)+' below requested service',detail:mw(normal-g)+' of corridor margin'});
 }};
 }
 if(mode==='dispatch'){
 const needed=load-unit-shift,feasible=Math.min(usable/span,b.AC_discharge_power_MW);
 return {title:'Cedar · two-hour delivery',unit:'MW',ref:unit,discrete:true,traceName:'Grid import',legend:'The battery and workload shift reduce grid import. Each column tests a different dispatch.',steps:['No relief','Shift only','Required','Energy limit'].map(snap),height:244,info:'One transformer is out. Compare alternatives for 17:00–19:00. Pre-position relief because no post-trip overload time is given. The UPS is unavailable for this service.',
 frame(t,i){
 const cut=i?shift:0,power=i===2?needed:i===3?feasible:0,imported=load-cut-power,short=Math.max(0,imported-unit),energy=power*span;
 const g=bus(150,23,219,[46,117,196])+node(60,117,'Grid need',mw(imported),short?'bad':'in',117)+wire(119,117,150,117)+
 node(303,46,'Site load',mw(load-cut),'',121)+wire(150,46,242,46)+text(189,25,'Load',ink,13)+
 node(303,196,'Site BESS',mw(power),power?'out':'idle',121)+wire(242,196,150,196,power?'out':'idle')+
 text(271,108,'Work shifted',ink,14)+text(271,130,mw(cut),green,17,720)+text(61,173,'Grid limit',ink,14)+text(61,194,mw(unit),green);
 const msg=[mw(load-unit)+' of relief is needed for two hours. Compare the power rating with usable energy.','The agreed shift reduces net demand. Check how much discharge must be sustained.',fmt(energy)+' MWh required versus '+fmt(usable)+' MWh deliverable. The requested dispatch cannot last two hours.','The battery can sustain '+mw(power)+' for two hours. Limit gross demand to '+mw(unit+power+cut)+' or secure '+mw(short)+' more relief for the full request.'][i];
 return data(g,i===2?'Fits for '+fmt(60*usable/needed,1)+' of '+fmt(span*60)+' min':mw(short)+' above grid limit',msg,imported,{bad:short>0||energy>usable,balance:fmt(load)+' − '+fmt(cut)+' − '+fmt(power)+' = '+mw(imported),energy,tag:fmt(energy)+' MWh needed · '+fmt(usable)+' MWh usable',detail:i===2?'The battery reaches reserve with '+fmt(span*60-60*usable/needed,1)+' min left.':i===3?fmt(usable)+' MWh ÷ '+span+' h = '+mw(power):''});
 }};
 }
 return {traceName:'Capability',legend:'Arrows mark available paths. Read the MW values as transfer limits and the MVA values as equipment ratings.',title:'Cedar · one outage at a time',height:278,unit:'MW',ref:load,discrete:true,steps:['Intact','Path out','Unit out','Common loss'].map(snap),info:'Independent planning cases at unity power factor. Compare transfer capability with the 300 MW request. Both transformers depend on the same corridor. No backup credit.',
 frame(t,i){
 const out=i===2,lost=i===3,corridor=[normal,n.corridor_after_one_path_out_MW,normal,0][i],net=Math.min(corridor,unit*(out?1:2)),live=lost?'idle':'in';
 const d=node(70,32,'Shared route',mw(corridor),live,133)+wire(70,57,70,84,live)+bus(70,88,218,[112,193])+bus(281,88,218,[112,193])+
 [112,193].map((y,j)=>{
 const closed=!j||!out,k=closed&&!lost?'in':'idle';
 return wire(70,y,120,y,k)+node(176,y,'T'+(j+1),closed?n.transformer_MVA_each+' MVA':'Out',k,110)+breaker(252,y,closed)+wire(263,y,281,y,k);
 }).join('')+wire(281,88,281,57,live)+node(281,32,'Available',mw(net),live,144)+text(184,253,'Requested import · '+mw(load),ink,16);
 return data(d,mw(net)+' available', ['The corridor limits transfer even with both units available.','Both transformers remain in service. The corridor sets the limit.','One unit limits the connection. Do not also remove a corridor path.','Both transformers lose their common grid supply. Two units do not provide independent grid feeds.'][i],net,{bad:net<load,balance:net>=load?mw(net-load)+' of margin':mw(load-net)+' short of request',tag:'Route '+mw(corridor)+' · transformers rated '+fmt((out?1:2)*n.transformer_MVA_each)+' MVA'});
 }};
}
const labs={campus:trains,dip:dipStudy,headroom,converter,'import-recovery':recovery,'shared-connection':shared,'retain-import':retain,'source-recovery':source};
function makeTrace(st){
 const steps=st.steps;
 const points=[];
 for(let j=0;j<steps.length;j++){
 const t=steps[j].t;
 if(j&&!st.discrete){
 const t0=steps[j-1].t;
 for(let k=1;k<=32;k++){
  const u=k===32?(steps[j].cut?t-Math.min(1e-8,(t-t0)*1e-5):t):t0+(t-t0)*k/32;
  const a=st.frame(u,j-1);points.push([u,a.v,a.alt]);
 }
 }
 const a=st.frame(t,j);points.push([t,a.v,a.alt]);
 }
 const vals=points.flatMap(v=>v.slice(1)).concat(st.ref).filter(Number.isFinite);
 const lo=Math.min(st.unit==='pu'?1:0,...vals),hi=Math.max(...vals),span=hi-lo||1;
 const x=t=>41+238*(t-steps[0].t)/(steps.at(-1).t-steps[0].t||1),y=v=>17+(hi-v)*70/span;
 let art=path('M41 13V87H279','#91a9aa',1)+text(36,22,fmt(hi),ink,12,600,'end')+text(36,90,fmt(lo),ink,12,600,'end');
 if(!st.discrete)art+=text(41,105,clock(steps[0].t),ink,12,600,'start')+text(279,105,clock(steps.at(-1).t),ink,12,600,'end');
 if(st.signed){
  const zero=y(0);
  art='<rect x="41" y="17" width="238" height="'+Math.max(0,zero-17)+'" fill="#e2f4ee"/><rect x="41" y="'+zero+'" width="238" height="'+Math.max(0,87-zero)+'" fill="#ffeacf"/>'+art;
  if(lo<0&&hi>0)art+=text(284,zero+4,'0',ink,12,650,'start');
 }
 if(st.ref!==undefined)art+=path('M41 '+y(st.ref)+'H279',red,1.5,'stroke-dasharray="5 4"');
 if(st.discrete){
 for(const [t,v]of points){const state=st.frame(t,t);art+=path('M'+x(t)+' 87V'+y(v),state.bad?red:green,9)+text(x(t),105,String(t+1),ink,12);}

 }else for(const j of [1,2]){
 if(Number.isFinite(points[0][j]))art+=path(points.map((p,i)=>(i?'L':'M')+x(p[0])+' '+y(p[j])).join(''),j===1?green:violet,2.5,j===2?'stroke-dasharray="5 4"':'');
 }
 if(st.signed){
  for(const e of steps)if(e.label.includes('Zero net MW'))art+='<circle cx="'+x(e.t)+'" cy="'+y(0)+'" r="3.5" fill="white" stroke="#173749" stroke-width="1.6"/>';
 }
 return {x,y,html:'<svg aria-hidden="true" viewBox="0 0 300 112">'+art+'<path class="pw-guide" stroke="#183749" stroke-width="1.25"/><circle class="pw-point" r="5" fill="#172f46" stroke="white" stroke-width="1.7"/></svg>'};
}

let serial=0;
function controller(root){
 const uid='pw'+(++serial);
 let st,trace,timer=0,pos=0,last=0,play=false,holdUntil=0;
 const find=s=>$(s,root);
 function cancel(){
  play=false;cancelAnimationFrame(timer);root.classList.remove('pw-running');
  if(find('.pw-play'))find('.pw-play').textContent='▶ Play';
 }
 function clear(){cancel();root.hidden=true;st=null}
 // Preserve animated SVG paths between samples when only their labels change.
 let priorShape='';
 function diagram(markup,description){
  const svg=find('.pw-power'),values=[];
  const shape=markup.replace(/(<text [^>]*>)([^<]*)(<\/text>)/g,(_,start,value,end)=>{values.push(value);return start+end});
  if(shape!==priorShape||!svg.firstElementChild||values.some(v=>v.includes('&'))){
   svg.innerHTML=markup;priorShape=shape;
  }else{
   svg.querySelectorAll('text').forEach((node,i)=>{if(node.textContent!==values[i])node.textContent=values[i]});
  }
  svg.setAttribute('aria-label',description);
 }
 function show(n,say=false){
  if(!st)return;
  const limit=st.steps.length-1;
  pos=clip(n,0,limit);const i=Math.floor(pos),j=Math.min(i+1,limit),a=st.steps[i],b=st.steps[j];
  const t=st.discrete?a.t:a.t+(b.t-a.t)*(pos-i);
  const f=st.frame(t,i);
  const when=st.discrete?'Step '+(i+1)+' of '+st.steps.length:clock(t);
  let sayText=when+' · '+a.label+'. '+f.main+'. '+f.balance+'. '+(f.tag?f.tag+'. ':'')+(st.twoStores?'Without site charging '+mw(f.alt)+'. ':'')+f.note;
  const range=find('input');
  range.value=st.discrete?i:Math.round(pos*1000);range.setAttribute('aria-valuetext',when+' · '+a.label);
  find('.pw-time').textContent=when+' · '+a.label;
  find('.pw-main').textContent=f.main;
  find('.pw-main').classList.toggle('pw-bad',!!f.bad);
  if(st.signed){
   const direction=f.v<0?'export':f.v>0?'import':'balanced';
   root.dataset.direction=direction;
   const between=pos>i&&Math.abs(f.v)>1e-8;
   if(between&&a.label.includes('Zero net MW'))find('.pw-time').textContent=when+' · '+(f.v<0?'Export':'Import');
  }
  diagram(f.diagram,sayText);
  find('.pw-balance').textContent=f.balance;find('.pw-reading').textContent=f.note;
  find('.pw-tag').textContent=f.tag||'';
  find('.pw-detail').innerHTML=f.detail||'';
  if(f.detail)sayText+= ' '+Array.from(find('.pw-detail').childNodes).filter(node=>node.nodeName!=='svg').map(node=>node.textContent).join(' ');
  if(f.detail)find('.pw-power').setAttribute('aria-label',sayText);
  if(trace){
   const cx=trace.x(t),cy=trace.y(f.v);
   find('.pw-guide').setAttribute('d','M'+cx+' 10V92');
   find('.pw-point').setAttribute('cx',cx);find('.pw-point').setAttribute('cy',cy);
  }
  find('.pw-scene').dataset.value=f.v;find('.pw-scene').dataset.time=t;
  for(const link of root.querySelectorAll('[data-stop]'))link.setAttribute('aria-current',+link.dataset.stop===i?'step':'false');
  if(say)find('.pw-sr').textContent=sayText;
 }
 function run(ts){
  if(!play||!st)return;
  if(ts<holdUntil){last=ts;timer=requestAnimationFrame(run);return}
  const next=pos+Math.min(150,ts-last)*Number(find('select').value)/2450;
  last=ts;
  if((st.signed||st.twoStores||st.timed)&&Math.floor(next)>Math.floor(pos)&&Math.floor(next)<st.steps.length-1){
   const k=Math.floor(next);
   show(k,true);holdUntil=ts+1050/Number(find('select').value);timer=requestAnimationFrame(run);return
  }
  if(next>=st.steps.length-1){cancel();show(st.steps.length-1,true);return}
  if(!st.discrete||Math.floor(next)!==Math.floor(pos))show(next);
  else pos=next;
  timer=requestAnimationFrame(run);
 }
 function mount(spec){
  cancel();st=spec;trace=st.unit?makeTrace(st):null;root.hidden=false;
  const key=st.ref!==undefined?' · Dashed '+fmt(st.ref)+' '+st.unit:'';
  root.classList.toggle('pw-timed',!!st.timed);
  root.classList.toggle('pw-stores',!!st.twoStores);
  root.classList.toggle('pw-signed',!!st.signed);
  root.innerHTML='<div class="pw-head"><span>Single-line study</span><strong id="'+uid+'">'+esc(st.title)+'</strong></div>'+
   '<div class="pw-controls"><button type="button" class="pw-play">▶ Play</button><button type="button" class="pw-reset">Restart</button><select aria-label="Replay speed"><option value=".5">½×</option><option value="1" selected>1×</option><option value="2">2×</option></select><b class="pw-time"></b></div>'+
   '<input aria-label="Study stage" type="range" min="0" max="'+(st.steps.length-1)*(st.discrete?1:1000)+'" step="1" value="0">'+
   '<div class="pw-stops">'+st.steps.map((e,i)=>'<button type="button" data-stop="'+i+'">'+((st.signed||st.twoStores||st.timed)?'<span class="pw-stamp">'+clock(e.t)+'</span>':(st.discrete&&st.unit?(i+1)+' · ':''))+esc(e.label)+'</button>').join('')+'</div>'+
   '<div class="pw-scene"><div class="pw-diagram"><svg class="pw-power" role="img" viewBox="0 0 370 '+st.height+'"></svg><div class="pw-key">'+(st.legend||'Arrows show direction · gray dashes show no flow')+'</div></div>'+
   '<div class="pw-readout"><strong class="pw-main"></strong><div class="pw-balance"></div>'+(st.signed?'<div class="pw-context">Demand − generation + charge − discharge</div>':'')+'<div class="pw-tag"></div>'+
   (trace?'<div class="pw-chart">'+trace.html+'<div class="pw-key">'+(st.signed?'<b>+ Import</b> · 0 MW · <b>− Export</b>':(st.traceName||'Meter')+' · '+st.unit+key)+'</div></div>':'')+
   '<div class="pw-detail"></div><div class="pw-reading"></div></div></div>'+
   '<div class="pw-compare"></div><div class="pw-info">'+esc(st.info)+' '+(st.discrete?'Steps have no time scale.':'Playback slows short intervals. Read elapsed time from the clock.')+'</div><div class="pw-sr" role="status"></div>';
  root.setAttribute('aria-labelledby',uid);
  find('.pw-play').onclick=()=>{
   if(play){cancel();show(pos,true);return}
   if(pos>=st.steps.length-1)show(0);
   holdUntil=0;play=true;root.classList.add('pw-running');find('.pw-play').textContent='Ⅱ Pause';last=performance.now();timer=requestAnimationFrame(run);
  };
  find('.pw-reset').onclick=()=>{cancel();show(0,true)};
  find('input').oninput=e=>{cancel();show(+e.target.value/(st.discrete?1:1000),true)};
  for(const b of root.querySelectorAll('[data-stop]'))b.onclick=()=>{cancel();show(+b.dataset.stop,true)};
  show(0);
  if(st.actions)for(const [label,fn]of st.actions){
   const b=document.createElement('button');b.type='button';b.textContent=label;
   b.onclick=()=>{cancel();fn();root.querySelector('.pw-play')?.focus({preventScroll:true})};find('.pw-compare').append(b);
  }
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
 for(let x=root.parentElement;x;x=x.parentElement)if(x.tagName==='DETAILS')x.addEventListener('toggle',()=>{if(!x.open)cancel()});
 return {mount,clear,cancel};
}
function holder(){
 const box=document.createElement('section');box.className='pw-lab';box.hidden=true;
 return box;
}
const classic=$('#experiment');
if(classic&&Object.hasOwn(labs,classic.dataset.model)){
 const name=classic.dataset.model,box=holder(),live=$('.lab-live',classic);
 $('.lab-meters',classic).after(box);
 const view=controller(box);
 classic.addEventListener('lab-values',e=>{
  const p=e.detail.c,spec=labs[name](p,e.detail.r);
  const alter=(k,v)=>()=>{const el=$('.lab-inputs [name="'+k+'"]',classic);el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))};
  if(name==='campus')spec.actions=[[p.dip?'Restore voltage':'Apply dip',alter('dip',1-p.dip)],[p.outage?'Restore train A':'Isolate train A',alter('outage',1-p.outage)],[p.dual?'Use one train':'Use two trains',alter('dual',1-p.dual)],['Next UPS mode',alter('mode',(p.mode+1)%3)]];
  if(name==='converter')spec.actions=[[p.device?'Compare BESS':'Compare STATCOM',alter('device',1-p.device)]];
  if(name==='headroom')spec.actions=[[p.secure_MW?'Remove relief':'Credit 5 MW',alter('secure_MW',p.secure_MW?0:5)]];
  view.mount(spec);
  if(name==='campus')live.classList.add('pw-campus');
 });
 new MutationObserver(()=>{if(live.getAttribute('aria-busy')==='true')view.clear()}).observe(live,{attributes:true,attributeFilter:['aria-busy']});
}
let bench;
document.addEventListener('path-update',e=>{
 const {id,p,q,stock}=e.detail;
 if(!Object.hasOwn(labs,id))return;
 if(!bench){
  const box=holder();$('#bench .columns').after(box);bench=controller(box);
 }
 if(!stock||!q){bench.clear();return}
 const spec=labs[id](p,q);
 spec.actions=[...document.querySelectorAll('#presets button')].map(b=>[spec.signed&&b.textContent==='Reset'?'Default case':'Try · '+b.textContent,()=>b.click()]);
 bench.mount(spec);
});
const cap=$('#cedar-study');
if(cap){
 const c=JSON.parse($('#cedar-config').textContent),box=holder();
 cap.append(box);const view=controller(box);
 const select=$('#cedar-mode');
 const openCase=()=>{if(location.hash==='#cedar-study')cap.open=true};
 openCase();window.addEventListener('hashchange',openCase);
 function change(){view.mount(cedar(c,select.value))}
 select.onchange=change;change();
}
})();
