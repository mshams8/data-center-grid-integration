/* Course 2.0. The trusted Python worker supplies all endpoints. The scrubber
   interpolates illustrative timing or reveals stages, never learner code. */
"use strict";
(() => {
 const panel=document.querySelector('#experiment');
 if(!panel)return;
 const model=panel.dataset.model, $=sel=>panel.querySelector(sel);
 const names={
  campus:'Who supplies the racks?',dip:'Where does battery energy go?',spectrum:'Which frequency survives sampling?',
  converter:'What current is left for voltage support?',dispatch:'Will the site be ready again?',
  perc1:'What fraction comes back?',headroom:'What changes when generation trips?',
  billing:'Who covers the unused commitment?',deferral:'Can the upgrade wait four years?'
 };
 const f=(v,d=2)=>Number(v.toFixed(d)).toLocaleString('en-US',{maximumFractionDigits:d});
 const pct=v=>f(v*100,1)+'%',mw=v=>f(v)+' MW',usd=v=>'US$'+f(v);
 const mint='#6de6c5',yellow='#ffca72',white='#f3fbff',blue='#88c7ff',red='#ff9c85',muted='#aec4cd',edge='#385766';
 const text=(x,y,s,color=white,size=18,anchor='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" font-weight="600" text-anchor="'+anchor+'">'+s+'</text>';
 const rect=(x,y,w,h,fill,rx=5,stroke='none')=>'<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+Math.max(0,h)+'" rx="'+rx+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.6"/>';
 const line=(x,y,X,Y,col=edge,w=2,dash='')=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" stroke="'+col+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>';
 const dot=(x,y,col,r=5)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>';
 const path=(pts,col,w=3,extra='')=>'<polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke="'+col+'" stroke-width="'+w+'" '+extra+'/>';
 const node=(x,y,w,title,v,col=mint)=>rect(x,y,w,70,'#163646',8,col)+text(x+w/2,y+26,title,muted,17)+text(x+w/2,y+52,v,col,20);
 const wire=(pts,col,live,p)=>path(pts,live?col:edge,live?3:2)+
  (live?path(pts,white,3.3,'stroke-dasharray="3 19" stroke-dashoffset="'+(-p*220)+'"'):'');
 const scale=(x,y,w,frac,col)=>rect(x,y,w,15,edge,3)+rect(x,y,w*Math.max(0,Math.min(1,frac)),15,col,3);
 const arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
 const ticks=(x0,x1,end,y,scale=1,d=2)=>arr(5,i=>{
  const x=x0+(x1-x0)*i/4;
  return line(x,y-6,x,y,muted,1)+text(x,y+16,f(i*end*scale/4,d),muted,15);
 }).join('');
 const frames={
  campus(c,r,p){
   const g=r.grid_MW-c.cooling,b=r.battery_MW,served=r.IT_served_MW;
   const color=b?yellow:g?mint:red;
   const routes=wire([[128,124],[163,124]],mint,r.grid_MW,p)+wire([[163,124],[211,124]],mint,g,p)+wire([[353,124],[463,124]],color,served,p)+
    wire([[163,124],[163,244],[210,244]],blue,c.cooling,p)+wire([[282,77],[282,89]],yellow,b,p);
   return [routes+node(12,89,116,'Grid',mw(r.grid_MW),mint)+node(211,89,142,['AC / DC / AC','Standby','Bypass'][c.mode],r.live_trains+' live '+(r.live_trains===1?'train':'trains'),color)+
    node(463,89,121,'IT served',mw(served),color)+node(211,6,142,'Battery',mw(b),b?yellow:muted)+node(211,209,142,'Cooling',mw(c.cooling),blue)+
    text(409,110,mw(served),color,17)+text(473,225,'Per live train',muted)+text(473,253,mw(r.IT_per_live_train_MW),white,23)+dot(163,124,white,4),
    c.dip?'Common dip':'Normal supply',
    !r.live_trains?'No train is available. The meter can still register cooling while all IT is unserved.':
    b?'The battery supplies 80 MW of IT demand. The meter sees only the '+mw(c.cooling)+' cooling load.':
    c.mode===2?'Bypass sends supply directly to the racks. This calculation assumes the incoming voltage is acceptable.':
    c.dual&&c.outage?'One train is out. The remaining train carries the entire 80 MW IT load.':
    c.dual?'Two trains provide redundancy. They divide the same 80 MW of IT demand when both are available.':'The rack load and cooling add at the grid meter. Isolate the only train and compare the two readings.'];
  },
  dip(c,r,p){
   const dt=c.duration_ms/1000, t=r.recovery_s, lost=r.battery_MW;
   // The full window uses a single time scale. No negative-time simulated samples.
   const total=dt+t, end=558, start=48, clear=start+(end-start)*dt/total;
   const sec=p*total, frac=t?Math.max(0,sec-dt)/t:0, grid=r.grid_MW+lost*frac;
   const x=start+(end-start)*p, y=v=>207-1.20*v;
   const vNow=sec<dt?c.voltage_pu:1, vDip=39+28*(1-c.voltage_pu);
   const eDip=r.total_kWh-r.ramp_kWh, share=r.total_kWh?r.ramp_kWh/r.total_kWh:0;
   const line1=[[start,y(100)],[start,y(r.grid_MW)],[clear,y(r.grid_MW)],[end,y(100)]];
   const line2=[[start,y(lost)],[clear,y(lost)],[end,y(0)]];
   return [text(14,24,'Grid  '+mw(grid),mint,19,'start')+text(585,24,'Battery  '+mw(100-grid),yellow,19,'end')+
    rect(start,34,clear-start,173,'#3c4041',0)+line(clear,35,clear,207,muted,1.5,'5 4')+
    text(300,24,'Input  '+f(vNow)+' pu',blue,17)+
    path([[start,39],[start,vDip],[clear,vDip],[clear,39],[end,39]],blue,3)+
    text(39,52,'V',blue,15,'end')+dot(x,sec<dt?vDip:39,blue,4)+
    [0,25,50,75,100].map(v=>text(39,y(v)+6,v,muted,16,'end')+line(start,y(v),end,y(v))).join('')+
    '<polygon points="'+start+',207 '+start+','+y(lost)+' '+clear+','+y(lost)+' '+end+',207" fill="#ffca7229"/>'+
    path(line1,mint,4)+path(line2,yellow,4,'stroke-dasharray="9 5"')+line(x,39,x,207,white,1.6)+dot(x,y(grid),mint)+dot(x,y(100-grid),yellow)+
    ticks(start,end,total,208,1,3)+text(310,242,'Time from dip onset (s)',muted,15)+
    rect(25,249,550,10,edge,3)+rect(25,246,550*(r.total_kWh?1-share:0),12,blue,3)+rect(25+550*(1-share),246,550*share,12,yellow,3)+
    text(25,282,'Dip  '+f(eDip)+' kWh',blue,17,'start')+text(575,282,'Recovery  '+f(r.ramp_kWh)+' kWh',yellow,17,'end'),
    f(sec,3)+' s · '+(sec<dt?'dip':t&&p<1?'recovery':t?'restored':'dip ends'),
    !r.total_kWh?'The UPS retains the full 80 MW. No battery discharge or recovery ramp is needed.':
    pct(share)+' of battery energy goes to the return ramp. A faster return saves energy but increases the rate of change in grid demand. Later recharge is excluded.'];
  },
  spectrum(c,r,p){
   const a=c.peak_MW, k=c.gain_pct/100, rate=c.reports_s, hz=c.signal_Hz, seconds=.2, tau=2*Math.PI;
   const mid=91,x=t=>194+385*t/seconds, y=u=>mid-55*u, now=seconds*p;
   const sig=t=>Math.cos(t*tau*hz), ang=now*hz*tau, ph=[85+50*Math.cos(ang),mid-50*Math.sin(ang)];
   const special=r.apparent_Hz===0||r.apparent_Hz===r.nyquist_Hz;
   let g=text(85,19,'Power vector',muted,16)+text(195,19,'Real power · ±'+mw(a),white,16,'start')+text(580,19,'200 ms',muted,16,'end')+
    '<circle cx="85" cy="91" r="50" fill="none" stroke="'+edge+'" stroke-width="2"/>'+line(24,mid,147,mid)+line(85,33,85,149)+
    line(85,mid,...ph,mint,4)+dot(...ph,white)+line(ph[0],ph[1],ph[0],mid,blue,2,'4 4')+dot(ph[0],mid,blue,4)+
    line(x(0),mid,x(seconds),mid)+path(arr(441,i=>[x(i/440*seconds),y(sig(i/440*seconds))]),mint,2.4)+
    path(arr(301,i=>[x(i/300*seconds),y(k*Math.cos(tau*r.apparent_Hz*i/300*seconds))]),yellow,2.4,'stroke-dasharray="6 5"')+
    arr(Math.floor(rate*seconds)+1,i=>dot(x(i/rate),y(k*sig(i/rate)),yellow,4)).join('')+
    line(x(now),32,x(now),150,white,1.5)+dot(x(now),y(sig(now)),mint)+text(85,169,hz+' Hz',mint,17)+
    text(194,169,'Reports · '+rate+'/s',yellow,16,'start')+text(580,169,'cosine start',muted,15,'end')+line(15,183,585,183);
   const xf=h=>175+h*6.5;
   g+=text(16,215,'Physical',mint,17,'start')+text(16,253,'Reported',yellow,17,'start');
   for(const [row,h,col] of [[218,hz,mint],[257,r.apparent_Hz,yellow]]){
    g+=line(xf(0),row,xf(60),row);
    if(row===257&&!k){g+=text(179,row-7,'No signal',muted,16,'start');continue}
    g+=line(xf(h),row,xf(h),row-23,col,4)+dot(xf(h),row-23,col,4)+text(xf(h)+(h>48?-10:10),row-6,h+' Hz',col,17,h>48?'end':'start');
   }
   return [g+[0,15,30,45,60].map(v=>text(xf(v),282,v,muted,16)).join(''),f(now*1000,0)+' ms',
    !k?'Zero gain removes the signal. A flat trace cannot establish that the source stopped.':
    (special?'At this sampling boundary the measured amplitude depends on phase. The animation starts at a cosine peak.':
     r.apparent_Hz!==hz?'The dots fit a '+r.apparent_Hz+' Hz curve. Gain can change their amplitude, but cannot identify the original '+hz+' Hz tone.':'At this rate, the signal lies below Nyquist. The filter still affects its amplitude.')+
    ' The rotating vector represents real-power modulation. Its horizontal projection gives the green wave.'];
  },
  converter(c,r,p){
   const v=c.voltage_pu, isVar=c.device===1, E=c.usable_MWh, S=c.rating_MVA, P=r.active_MW, Q=r.reactive_MVAr;
   const cap=r.capability_MVA, cx=146,cy=144,R=105, X=cx+R*P/cap,Y=cy-R*Q/cap;
   const t=p*c.window_s, delay=c.delay_ms/1000;
   const state=isVar?'Reactive only':!P?'No active output':t<delay?'Waiting':t>delay+r.supply_s+1e-8?'Energy spent':'Supplying MW';
   const left=isVar?0:Math.max(0,E-Math.max(0,t-delay)*P/3600);
   const active=state==='Supplying MW';
   return [text(145,20,'Current limit · 1 pu',muted,17)+[.25,.5,.75,1].map(v=>line(cx+R*v,cy-4,cx+R*v,cy+4,muted,1)+line(cx-4,cy-R*v,cx+4,cy-R*v,muted,1)).join('')+
    '<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" stroke="'+blue+'" fill="#173749" stroke-width="2.5"/>'+
    line(22,cy,272,cy)+line(cx,30,cx,261)+line(cx,cy,X,cy,mint,5)+line(X,cy,X,Y,yellow,4)+line(cx,cy,X,Y,white,2,'6 4')+dot(X,Y,white,6)+
    [0,.5,1].map(v=>text(cx+R*v,cy+20,v,muted,14)+text(cx-9,cy-R*v+4,v,muted,14,'end')).join('')+text(97,73,'Iq (pu)',yellow,15,'end')+text(204,188,'Ip (pu)',mint,15,'start')+text(147,282,'At '+f(v)+' pu voltage',muted,17)+
    text(311,34,'Current allocation limit',muted,17,'start')+text(311,70,'Ip  '+f(P/cap,3)+' pu',mint,21,'start')+text(311,97,'Iq  ≤ '+f(Q/cap,3)+' pu',yellow,21,'start')+
    text(311,126,mw(P)+'   ·   '+f(Q)+' MVAr',white,17,'start')+line(311,143,576,143)+
    text(311,174,state,white,20,'start')+text(311,202,'Active now  '+mw(active?P:0),mint,18,'start')+
    scale(311,220,255,E&&!isVar?left/E:0,mint)+text(311,264,isVar?'No active energy store':f(left,3)+' MWh left',muted,17,'start'),
    f(t,1)+' s',
    isVar?'A STATCOM can support voltage but cannot sustain the requested MW in this model.':
    !P?'Active output needs both a positive request and stored energy. The full current is available for reactive support.':
    'Active power uses '+pct(P/cap)+' of rated current. Up to '+f(Q)+' MVAr remains on the current circle. Delay and usable energy limit delivery over the full window.'];
  },

  dispatch(c,r,p){
   const end=4+Math.max(r.recovery_h,c.gap_h),t=end*p;
   // A broken time axis keeps a short dispatch readable even with a long refill.
   const x=h=>h<=4?20+53*h:232+(h-4)*340/(end-4), endX=x(4+r.recovery_h);
   const bar=(h,u,y,color,label)=>rect(x(h),y,x(u)-x(h),23,color,4)+text(20,y-9,label,white,17,'start');
   const work=c.workload_MW, discharge=r.battery_MW, next=x(4+c.gap_h);
   const charging=t>=4&&t<4+r.recovery_h;
   const power=t>=4?(charging?r.recovery_import_MW:100):100-work-(t<r.run_h?discharge:0);
   const q=r.grid_recharge_MWh/c.charge_MW;
   const now=p*(4+Math.max(r.recovery_h,c.gap_h));
   return [text(20,24,'Dispatch · 4 h',mint,18,'start')+text(570,24,'Recovery · '+f(r.recovery_h)+' h',yellow,18,'end')+
    rect(20,39,212,183,'#163744')+rect(232,39,340,183,'#213343')+
    bar(0,4,76,mint,'Shifted work · '+mw(work))+
    bar(0,discharge?r.run_h:0,134,blue,'Battery · '+mw(discharge))+
    bar(4,4+q,192,yellow,'Recharge and catch-up · '+f(r.grid_recharge_MWh+r.catch_up_MWh)+' MWh')+
    rect(x(4+q),192,endX-x(4+q),23,red,4)+line(next,39,next,228,red,3,'5 4')+
    line(x(now),37,x(now),224,white,3)+dot(x(now),37,white)+
    text(22,246,'Start',muted,16,'start')+text(232,246,'4 h',muted,16)+text(574,246,'Next call at '+f(4+c.gap_h)+' h',red,16,'end')+
    text(22,279,'Grid now   '+mw(power),white,19,'start')+text(574,279,'100 MW baseline',muted,16,'end'),
    f(t,2)+' h',
    (r.shortfall_MWh>1e-7?'The call misses '+f(r.shortfall_MWh)+' MWh. ': 'The site sustains the 50 MW call. ')+
    (r.recovery_gap_MWh>1e-7?f(r.recovery_gap_MWh)+' MWh still needs recovery at the next call.':'Recovery fits the available gap.')+
    ' Time scales change at hour 4. Yellow is charging. Coral shows local catch-up after charging.'];
  },
  perc1(c,r,p){
   const end=Math.max(c.duration_ms,r.end_ms)+Math.max(45,r.end_ms*.09),t=p*end;
   const ceased=r.ceased_pct>0;
   const off=ceased&&t>=c.Tcease_ms, rise=r.end_ms>0&&t>=r.restart_ms;
   const fraction=rise?Math.min(1,(t-r.restart_ms)/c.Tramp_ms):0;
   const P=off?r.post_clear_MW+(r.settled_MW-r.post_clear_MW)*fraction:100;
   const step=t<c.duration_ms?(off?1:0):!ceased?0:!r.end_ms?1:!rise?2:3;
   const x=t=>56+506*t/end,y=v=>242-(v-20)*1.12;
   let points=[[x(0),y(100)]];
   if(ceased)points.push([x(c.Tcease_ms),y(100)],[x(c.Tcease_ms),y(r.post_clear_MW)]);
   if(r.end_ms)points.push([x(r.restart_ms),y(r.post_clear_MW)],[x(r.end_ms),y(r.settled_MW)]);
   points.push([x(end),y(r.settled_MW)]);
   const subtitle=['Dip test','Cessation','Wait','Return'];
   const vals=[f(c.voltage_pu)+' pu',f(r.ceased_pct)+'% off',r.end_ms?c.Trecon_ms+' ms':'—',r.end_ms?c.Tramp_ms+' ms':'—'];
   const cards=subtitle.map((label,i)=>node(10+150*i,12,130,label,vals[i],step===i?mint:muted)+(i<3?text(150+150*i,54,'›',mint,25):'')).join('');
   return [cards+text(26,118,'Online fraction  '+pct((P-20)/80),mint,18,'start')+
    text(572,118,'Campus  '+mw(P),white,20,'end')+rect(x(0),141,x(c.duration_ms)-x(0),102,'#3c4041',0)+
    [20,40,60,80,100].map(v=>text(45,y(v)+5,v,muted,15,'end')+line(x(0),y(v),x(end),y(v))).join('')+
    line(x(c.duration_ms),144,x(c.duration_ms),256,yellow,2,'4 5')+path(points,mint,4)+line(x(t),147,x(t),257,white,1.5)+dot(x(t),y(P),white,6)+
    ticks(x(0),x(end),end,248,1,1)+text(306,288,'Time from dip onset (ms)',muted,16)+text(44,138,'MW',white,15,'end'),
    f(t,0)+' ms',
    !ceased?'No load ceases. Check the strict voltage threshold, the timer and the fraction set to cease.':
    f(r.ceased_pct)+'% of UPS demand ceases. '+f(100-r.final_online_pct)+'% remains off after recovery. The 20 MW cooling load stays on. This reduced model shows fraction logic only.'];
  },
  headroom(c,r,p){
   const after=p>=.5&&c.onsite_MW>0, imp=after?r.post_trip_import_MW:r.normal_import_MW, pathMW=imp+c.other_MW;
   const excess=Math.max(0,pathMW-c.limit_MW),col=excess?red:mint,ratio=pathMW/c.limit_MW;
   const size=542/Math.max(c.limit_MW,pathMW,r.before_total_MW,r.after_total_MW);
   let g=wire([[44,86],[132,86]],col,true,p)+wire([[206,86],[310,86],[310,50],[463,50]],blue,true,p)+wire([[310,86],[310,144],[463,144]],mint,imp,p)+
    line(44,60,44,112,white,6)+line(310,42,310,149,white,6)+
    [157,182].map(cx=>'<circle cx="'+cx+'" cy="86" r="26" stroke="'+col+'" stroke-width="3" fill="none"/>').join('')+
    text(17,36,'Grid',muted,18,'start')+text(169,44,mw(pathMW),col,21)+text(172,139,'Path limit '+mw(c.limit_MW),muted,16)+
    node(463,14,123,'Others',mw(c.other_MW),blue)+node(463,109,123,'Site import',mw(imp),mint)+
    text(375,120,after?'Gen. off':c.onsite_MW?'Gen. on':'No gen.',after?red:muted,16)+
    rect(27,199,size*c.other_MW,22,blue,2)+rect(27+size*c.other_MW,199,size*imp,22,mint,2)+
    rect(27+size*c.limit_MW,199,excess*size,22,red,2)+line(27+size*c.limit_MW,189,27+size*c.limit_MW,232,white,3)+
    ticks(27,569,542/size,228,1,1)+text(300,286,'Path loading (MW)',muted,16)+text(27,274,pct(ratio)+' of limit',col,19,'start')+text(574,274,excess?mw(excess)+' over':mw(c.limit_MW-pathMW)+' spare',col,19,'end');
   return [g,!c.onsite_MW?'No unit':after?'After trip':'Before trip',
    (r.base_shortfall_MW?'The starting case already exceeds the path limit. A trip-only response cannot solve it.':
    !c.onsite_MW?'There is no generator to lose. The trip response does not activate.':
    r.shortfall_MW?'A generator trip leaves a '+mw(r.shortfall_MW)+' gap even after the selected response.':'Both flows fit this path. Verify the response time before relying on that relief.')+
    ' The transformer symbol represents the limiting path. This is a one-for-one MW screen.'];
  },
  billing(c,r,p){
   const peak=c.peak_MW,floor=r.floor_MW,extra=r.extra_USD;
   const x=v=>29+540*v/40, mark=x(floor);

   return [text(27,30,'Peak demand',blue,18,'start')+text(571,30,mw(peak),blue,22,'end')+
    rect(29,48,540,22,edge,3)+rect(29,48,540*peak/40*p,22,blue,3)+
    text(27,108,'Billed demand',white,18,'start')+text(571,108,mw(r.billing_MW),white,22,'end')+
    rect(29,126,540,24,edge,3)+rect(29,126,540*Math.min(peak,p*r.billing_MW)/40,24,blue,3)+
    rect(x(peak),126,540*Math.max(0,r.billing_MW*p-peak)/40,24,yellow,3)+
    line(mark,119,mark,166,white,2)+text(Math.max(88,Math.min(mark,512)),187,'Floor '+mw(floor),yellow,16)+line(28,202,570,202)+
    text(28,231,'At actual peak',blue,17,'start')+text(572,231,'Extra from floor',yellow,17,'end')+
    text(28,267,usd(r.measured_cost_USD),white,22,'start')+text(572,267,usd(extra),yellow,22,'end'),
    'Bill breakdown',
    (extra?usd(extra)+' of this month’s charge comes from the minimum billing demand. A lower peak alone will not reduce it.':'The actual peak sets the bill. The floor adds no charge this month.')+' This is the customer’s demand charge. The amount recovered from other customers needs a separate cost study.'];
  },
  deferral(c,r,p){
   const stage=Math.min(4,Math.floor(p*5)),need=y=>5+c.growth_MW_year*y,cap=r.campus_credit_MW;
   const k=103/Math.max(40,need(3));
   let g=text(19,26,'Required relief · MW',white,18,'start')+text(580,26,'Available  '+mw(cap),blue,18,'end');
   for(let i=0;i<4;i++){
    const X=33+i*115,h=need(i),col=h>cap?red:mint;
    g+=rect(X,164-k*h,76,k*h,col,4)+text(X+38,46,h,col,18)+text(X+38,191,'Year '+i,i===stage?white:muted,17);
   }
   g+=line(16,164-k*cap,479,164-k*cap,blue,2,'6 5')+line(17,164,576,164)+
    line(526,86,526,163,yellow,2)+text(528,75,'Build',yellow,17)+text(528,191,'Year 4',yellow,17)+
    dot([71,186,301,416,526][stage],209,white,5)+line(15,222,585,222)+
    text(20,247,'Build now',muted,16,'start')+text(20,274,'US$60 million',white,19,'start')+
    text(575,247,'Delay · present cost',muted,16,'end')+text(575,274,r.gap_MW?'Infeasible':usd(r.total_PV_million)+' million',white,19,'end');
   return [g,'Year '+stage,
    r.gap_MW?'Relief first runs short in Year '+r.covered_years+'. Price a remedy for the gap before comparing costs.':
    Math.abs(r.saving_million)<1e-8?'Both options have the same present cost. Confirm that relief can be delivered.':
    'All four years are covered in this screen. '+(r.saving_million>0?'Delaying construction saves ':'Building now saves ')+usd(Math.abs(r.saving_million)*1000000)+' in present value.'];
  }
 };


 const make=(tag,cls,txt)=>{const el=document.createElement(tag);el.className=cls;if(txt)el.textContent=txt;return el};
 const button=(cls,txt)=>{const b=make('button',cls,txt);b.type='button';return b};
 const station=make('div','eng-station');
 const title=make('div','eng-top'),expand=button('eng-expand','Full screen'),work=make('div','eng-work');
 const inputs=$('.lab-inputs'),actions=$('.lab-actions'),steps=[...panel.querySelectorAll('.lab-body > .step-name')];
 const control=make('div','eng-control'),visual=make('div','eng-visual'),code=$('.lab-code'),meters=$('.lab-meters');
 const live=$('.lab-live'),detailed=make('div','eng-detailed');
 const shell=make('div','eng-monitor'),chart=make('div','eng-graphic'),ribbon=make('div','eng-time');
 const play=button('eng-play','Play'),progress=make('input','eng-track'),position=make('span','eng-now');
 progress.type='range';progress.min='0';progress.max='1000';progress.value='1000';progress.setAttribute('aria-label','Animation position');
 const callout=make('div','eng-insight'),fact=make('p','eng-fact');
 const tip=make('div','eng-tip'),focus=button('eng-focus','View in Python'),expression=make('code','eng-line');
 const keys={dual:'trains =',dip:'elif case',outage:'healthy =',mode:'elif case',cooling:'cooling =',
   signal_Hz:'folded =',reports_s:'folded =',gain_pct:'filtered =',peak_MW:model==='billing'?'billed =':'filtered =',
   voltage_pu:model==='perc1'?'qualifies =':model==='dip'?'retained =':'capability =',
   command_pu:'active_current =',limit_pu:'active_current =',duration_ms:model==='perc1'?'and case':'dip =',
   ramp_MW_s:'seconds =',device:'if case',window_s:'available =',delay_ms:'available =',request_MW:'active = min',
   usable_MWh:'delivered =',rating_MVA:'capability =',nameplate_MWh:'ac =',workload_MW:'discharge =',
   charge_MW:'refill =',gap_h:'recovery_gap =',catch_up:'backlog =',Vcease_pu:'qualifies =',Tcease_ms:'and case',
   Fcease_pct:'off =',Frecon_pct:'final =',Trecon_ms:'start =',Tramp_ms:'"end_ms"',limit_MW:'room =',other_MW:'room =',
   campus_MW:'normal =',onsite_MW:'normal =',secure_MW:'after =',commitment_MW:'floor =',
   growth_MW_year:'needs =',relief_MW:'available =',discount_pct:'factor =',fee_million:'service =',deposit_million:'work ='};
 const source=$('#lab-source');
 const fields=[...inputs.querySelectorAll('input, select')];
 let selected=fields[0],selection=null;
 function highlight(el){
  selected=el;
  const lines=source.value.split('\n');
  const i=lines.findIndex(s=>s.trim().startsWith(keys[el.name]));
  const lab=el.labels[0]?.firstChild?.textContent.trim()||el.name;
  const label=el.tagName==='SELECT'?el.selectedOptions[0].textContent:el.value+' '+el.dataset.unit;
  const header=tip.querySelector('strong');
  header.textContent=lab+' · '+label+(i<0?'':' · line '+(i+1));
  expression.textContent=i<0?'This line has changed in your draft.':lines[i].trim();
  selection=i<0?null:[lines.slice(0,i).join('\n').length+(i?1:0),lines[i].length];
 }
 function jump(){
  code.open=true;source.focus({preventScroll:true});
  if(selection){const [start,len]=selection;source.setSelectionRange(start,start+len);
   source.scrollTop=Math.max(0,(source.value.slice(0,start).split('\n').length-3)*parseFloat(getComputedStyle(source).lineHeight));}
  source.scrollIntoView({block:'center',behavior:'instant'});
 }
 focus.onclick=jump;
 tip.append(make('strong',''),expression,focus);
 title.append(make('strong','',names[model]),expand);
 station.setAttribute('role','region');station.setAttribute('aria-label','Interactive engineering workspace');
 steps[0].before(station);
 const cue=$('.observe-cue'),instructions=$('.step-instruction'),delta=$('.live-change');
 control.append(steps[0],instructions,actions,inputs,tip);
 ribbon.append(play,progress,position);
 const keys29={
   dip:'Solid line · grid (MW)    /    Dashed line · battery (MW)    /    Upper trace · voltage (pu)',
   perc1:'Solid line · campus import (MW)    /    Dashed line · voltage clears',
   headroom:'Left segment · other loads    /    Right segment · site    /    White marker · path limit',
   converter:'Horizontal · active current    /    Vertical · reactive current    /    Dashed line · total',
   spectrum:'Solid line · physical tone    /    Dashed line · reported tone    /    Dots · samples'
 };
 shell.append(chart,ribbon);
 if(keys29[model])shell.append(make('p','key29',keys29[model]));
 callout.append(make('strong','','What changes and why'),fact);
 visual.append(steps[1],cue,shell,callout);
 work.append(control,visual);
 // All original controls remain in the lab, including saved runs and the unmodified reference plot.
 station.append(title,meters,work,detailed,delta);
 detailed.append(code,live);
 fields.forEach(el=>{for(const ev of ['focus','input'])el.addEventListener(ev,()=>highlight(el))});
 source.addEventListener('input',()=>highlight(selected));
 $('.lab-restore').addEventListener('click',()=>highlight(selected));
 highlight(selected);
 const modal=make('dialog','eng-modal'),marker=document.createComment('Experiment position');
 modal.setAttribute('aria-label',names[model]);
 document.body.append(modal);
 let frozenAt=0;
 expand.addEventListener('click',()=>{
   if(modal.open){modal.close();return}
   frozenAt=scrollY;panel.before(marker);modal.append(panel);
   expand.textContent='Exit full screen';modal.showModal();modal.scrollTop=0;expand.focus({preventScroll:true});
 });
 modal.addEventListener('close',()=>{
   marker.replaceWith(panel);expand.textContent='Full screen';expand.focus({preventScroll:true});
   window.scrollTo({top:frozenAt,behavior:'instant'});
 });
 let values=null,frame=0,positionFrac=1,previous=null;
 const seconds={spectrum:10,dip:8,dispatch:10,deferral:8,perc1:9,headroom:6,billing:4,campus:6,converter:8}[model];
 function paint(p){
  if(!values)return;
  const {c,r}=values;
  positionFrac=Math.max(0,Math.min(1,p));
  const [drawing,stamp,idea]=frames[model](c,r,positionFrac);
  chart.innerHTML='<svg viewBox="0 0 600 296" role="img" aria-label="'+names[model]+' '+stamp+'">'+drawing+'</svg>';
  if(fact.textContent!==idea)fact.textContent=idea;
  position.textContent=stamp;progress.value=Math.round(1000*positionFrac);
  progress.setAttribute('aria-valuetext',stamp);
 }
 function pause(){cancelAnimationFrame(frame);frame=0;play.textContent=positionFrac>=1?'Replay':'Play'}
 function animate(){
  if(frame){pause();return}
  if(!values)return;
  const t0=performance.now(),offset=positionFrac>=1?0:positionFrac;
  play.textContent='Pause';
  let last=-1e6;
  function tick(t){
   if(!panel.open||document.hidden){pause();return}
   const p=offset+(t-t0)/(seconds*1000);
   if(t-last>=32||p>=1){paint(p);last=t}
   if(p>=1)pause();else frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
 }
 play.onclick=animate;
 progress.oninput=()=>{pause();paint(Number(progress.value)/1000);pause()};
 panel.addEventListener('toggle',()=>{if(!panel.open)pause()});
 panel.addEventListener('lab-values',e=>{
   values=e.detail;
   const changed=fields.find(el=>previous&&values.c[el.name]!==previous[el.name]);
   highlight(changed||selected);previous=values.c;
   pause();paint(1);pause();
   play.disabled=progress.disabled=false;
   station.classList.remove('eng-updating');
 });
 const observe=new MutationObserver(()=>{
   if(live.getAttribute('aria-busy')==='true'||!meters.children.length){
    pause();play.disabled=progress.disabled=true;station.classList.add('eng-updating');
    if(live.getAttribute('aria-busy')==='false'){chart.replaceChildren();fact.textContent='Calculation unavailable. See the message below.'}
   }
 });
 observe.observe(live,{attributes:true,attributeFilter:['aria-busy']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 window.addEventListener('pagehide',pause);
})();
