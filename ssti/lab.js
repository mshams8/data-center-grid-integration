'use strict';
const $=id=>document.getElementById(id),val=id=>$(id).value,out=(id,t)=>$(id).textContent=t,
pick=(id,n)=>$(id).selectedIndex=n,reads=(id,items)=>$(id).innerHTML=items.map(([s,v])=>'<div>'+s+'<b>'+v+'</b></div>').join('');
function screenCase(){
 const off=val('top')==='Outage',x=off?.32:.16,m=+val('rating'),ext=892.4/x/Math.hypot(1,.05),all=ext+892.4/.3/Math.hypot(1,.05),u=m/892.4*(1-ext/all)**2;
 $('network').setAttribute('aria-label','Generator behind 0.30 pu connected to the campus bus. '+(off?'One grid circuit in service, one open.':'Two parallel grid circuits in service.'));out('ratingOut',m+' MVA');out('status',off?'Open':'X = 0.32');
 $('line2').setAttribute('stroke-dasharray',off?'6 10':'none');$('line2').setAttribute('stroke',off?'#ac4619':'currentColor');
 reads('fault',[['With machine',Math.round(all)+' MVA'],['Without machine',Math.round(ext)+' MVA'],['UIF-style index',u.toFixed(4)]]);
 out('calc',m+' / 892.4 × (1 − '+ext.toFixed(1)+' / '+all.toFixed(1)+')² = '+u.toFixed(4)+'. Grid X = '+x+' pu.');
 const a=+val('proxy');out('afl','716 − ('+a+' − 716) = '+(1432-a)+' MVA');
}
function chart(id,a,idx,mode){
 const W=Math.max(240,Math.round($(id).clientWidth)),H=W<500?224:276,X=49,w=W-X-22,Y=24,h=H-Y-38,end=a.length-1;
 const quiet=!mode&&val("case")==="Quiet",mx=quiet?1:Math.max(0.001,...a.map(Math.abs))*1.05,min=mode?0:-mx;
 const x=i=>X+i*w/end,y=v=>Y+(mx-v)*h/(mx-min);
 let s='<svg role="img" aria-label="'+(mode?'Torque gain by frequency. Numeric value below.':quiet?'No forcing. All deviations are zero.':'PSCAD deviations versus seconds. Shading marks the drive from one to three seconds.')+'" viewBox="0 0 '+W+' '+H+'">';
 if(!mode&&!quiet)s+='<rect x="'+x(1000)+'" y="'+Y+'" width="'+(w*2/7)+'" height="'+h+'" fill="#f9e5ce"/>';
 const label=(i,j,t,align='middle')=>'<text class="axis" x="'+i+'" y="'+j+'" fill="#284957" text-anchor="'+align+'">'+t+'</text>';
 for(const v of [mx,min,...(mode?[]:[0])])s+='<path d="M'+X+' '+y(v)+'h'+w+'" stroke="#b4ceca"/>'+label(X-6,y(v)+4,v===0?'0':v.toFixed(mx<1?2:mx<9?1:0),'end');
 const ticks=mode?[10,20,30,40,50]:[0,1,2,3,4,5,6,7];
 for(let t of ticks)s+=label(x(mode?(t-10)*50:t*1000),H-16,t);
 s+=label(X,16,mode?'Torque · mpu/MW vs Hz':quiet?'Time · seconds / zero input':'Time · seconds / shaded = tone','start');
 s+='<path d="M'+a.map((v,i)=>x(i).toFixed(2)+' '+y(v).toFixed(2)).join('L')+'" stroke="#006956" stroke-width="1.55" fill="none"/><g id="'+id+'Mark"><path d="M0 '+Y+'v'+h+'" stroke="#b14819" stroke-width="2"/><circle r="5" fill="#b14819"/></g></svg>';
 $(id).innerHTML=s;$(id).move=i=>{let mark=$(id+'Mark');mark.setAttribute('transform','translate('+x(i)+',0)');mark.lastChild.setAttribute('cy',y(a[i]))};$(id).move(idx);
}
const arr=()=>R[val('net')][$('span').selectedIndex];
function sweep(){
 const k=$('span').selectedIndex;
 $('shaft').innerHTML=['HP','IP','LP A','LP B','G','EX'].map((item,i)=>'<span>'+item+'</span>'+(i==5?'':'<i class="'+(i===k?'on':'')+'"></i>')).join('');
 const a=arr(),i=+val('tone'),f=(10+i*.02).toFixed(2);
 chart('response',a,i,true);out('hz',f+' Hz');
 out('gain',f+' Hz · '+$('span').selectedOptions[0].text+' · '+a[i].toFixed(3)+' mpu of incremental torque per MW of command. The highlighted coupling is shown above.');
}
const titles={Quiet:'No forcing',Intact:'Both circuits',Outage:'One circuit out',OffTone:'12 Hz detuning',Buffer:'Reduced command',Dispatch:'Higher dispatch',Loop8:'Test feedback',HalfStep:'Half time step',Check:'20.2 Hz check'};
for(let id of ['case','left','right'])for(let key in titles)$(id).add(new Option(key+' · '+titles[key],key));
$('case').value='Outage';$('left').value='Outage';$('right').value='Loop8';
function point(){
 const i=+val('cursor'),d=D[val('case')],j=$('channel').selectedIndex;
 $('wave').move(i);out('time',(i/1000).toFixed(3)+' s');out('point',$('channel').selectedOptions[0].text+'  →  '+d.y[j][i].toFixed(4)+(val('case')==='Quiet'?'  ·  no forcing':i>=3000?'  ·  tone off':i<1000?'  ·  before drive':'  ·  drive window'));
}
function replay(){
 const k=val('case'),d=D[k],[f,x,p,a,g]=d.params;
 out('inputs',k+' · Xs '+x+' pu · dispatch '+p+' pu · '+a+' MW command at '+f+' Hz · gain '+g+' · '+(k==='HalfStep'?12.5:25)+' µs');
 chart('wave',d.y[$('channel').selectedIndex],+val('cursor'),false);point();
 reads('trend',[['Peak |ΔT|',d.peak.toFixed(2)+' mpu'],['RMS 4–5 s',d.early.toFixed(2)+' mpu'],['RMS 6–7 s',d.late.toFixed(2)+' mpu']]);
 out('finding',k==='Check'?'The 20.2 Hz test excites several modes. Broadband torque RMS cannot identify one mode or its growth rate. Compare with Dispatch.':k==='Quiet'?'No imposed tone. The equilibrium remains steady.':(d.late>d.early?'The late window is larger. Remove the feedback and repeat with Outage.':'The late window is smaller. A strong response during the burst can decay afterward.')+' RMS ratio '+(d.late/d.early).toFixed(3)+'.');
 $('csv').href=k+'.csv';$('csv').download=k+'.csv';
}
$('pair').onchange=()=>{
 if(val('pair')){const [l,r]=val('pair').split(',');$('left').value=l;$('right').value=r;compare()}
};
function compare(){
 const n=val('left'),m=val('right'),a=D[n],b=D[m];
 const preset=[...$('pair').options].find(o=>o.value===n+','+m);
 $('pair').value=preset?preset.value:'';
 const params=k=>[...D[k].params,k==='HalfStep'?12.5:25],u=params(n),v=params(m);
 const diff=['Frequency (Hz)','Grid X (pu)','Dispatch (pu)','Command (MW)','Feedback gain','Step (µs)'].flatMap((name,i)=>u[i]===v[i]?[]:[name+' '+u[i]+' → '+v[i]]);
 out('changes',diff.length?diff.join(' · '):'Same inputs');
 $('compare').innerHTML='<table><thead><tr><th>Measure</th><th>'+n+'</th><th>'+m+'</th></tr></thead><tbody>'+[['Peak |ΔT| · mpu','peak'],['Mode 1 · Hz','mode'],['σ₁ · s⁻¹','sigma'],['Mode 2 · Hz','mode2'],['σ₂ · s⁻¹','sigma2'],['Dₑ at 15.8 Hz · pu/pu','de'],['Late RMS · mpu','late']].map(([s,k])=>'<tr><th scope="row">'+s+'</th><td>'+a[k].toFixed(3)+'</td><td>'+b[k].toFixed(3)+'</td></tr>').join('')+'</tbody></table>';
 let note=n===m?'Select a different comparison.':a.sigma*b.sigma<0?'The mode changes stability. Pair Outage and Loop8 to isolate the artificial feedback.':Math.abs(a.sigma-b.sigma)<1e-6?'The modal growth rate is unchanged. A smaller peak alone cannot demonstrate added damping.':'Both modes decay. Check the network, loading and drive before assigning a cause.';
 const has=k=>n===k||m===k;
 if(diff.length>1)note='Several inputs changed. This pair cannot isolate a cause.'+(has('HalfStep')?' Compare Intact with HalfStep to test convergence.':'');
 else if(n!==m&&has('HalfStep'))note='Only the integration step changes. Both sampled peaks round to 109.951 mpu. The time-step check passes for this run.';
 else if(n!==m&&has('Loop8'))note='Mode 1 decays in Outage and grows in Loop8. The test feedback changes the sign of σ₁. Mode 2 continues to decay.';
 else if(n!==m&&has('Check'))note='Only the drive frequency changes. The poles are unchanged. Multiple modes contribute to the 20.2 Hz test after forcing stops. Use σ₂ for the second mode, not broadband RMS.';
 out('verdict',note);
}
let frame;
function pause(){cancelAnimationFrame(frame);frame=null;out('play','Play')}
$('play').onclick=()=>{if(frame)return pause();out('play','Pause');let i=+val('cursor');if(i>=7000)i=0;const t=performance.now();
 function tick(t1){$('cursor').value=Math.min(7000,i+Math.max(0,t1-t)*.5);point();if(+val('cursor')<7000)frame=requestAnimationFrame(tick);else pause()}
 frame=requestAnimationFrame(tick)};
$('start').onclick=()=>{pause();$('cursor').value=0;point()};
$('stop').onclick=()=>{pause();$('cursor').value=3000;point()};
$('cursor').oninput=()=>{pause();point()};
for(let id of ['top','rating','proxy'])$(id).oninput=screenCase;
for(let id of ['net','span','tone'])$(id).oninput=sweep;
for(let id of ['case','channel'])$(id).oninput=()=>{pause();replay()};
for(let id of ['left','right'])$(id).oninput=compare;
$('peak').onclick=()=>{$('tone').value=arr().indexOf(Math.max(...arr()));sweep()};
$('back').onclick=()=>{$('tone').value=290;sweep()};
$('quiz').onsubmit=e=>{e.preventDefault();out('answer',['Reconsider. This rating substitution is a ranking aid. It has no validated clearance threshold.','Look again at the two RMS windows. A larger peak can be forced even when the mode decays.','Correct. Request shaft, controller and network evidence before setting a condition.'][$('quiz').elements.q.value])};
$('save').onclick=()=>{let a=document.createElement('a');a.download='SSTI-decision.txt';a.href=URL.createObjectURL(new Blob(['SSTI • illustrative study\n'+$('changes').innerText+'\n'+$('compare').innerText+'\n'+val('memo')],{type:'text/plain'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
screenCase();sweep();replay();compare();window.addEventListener('resize',()=>{sweep();replay()});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});

