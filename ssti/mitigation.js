'use strict';
const el=id=>document.getElementById(id), put=(id,t)=>el(id).textContent=t, fmt=(n,d=2)=>Number(n).toFixed(d);
const lessons=[
['Tune the UPS voltage loop','The rectifier changes its AC current request in response to DC-link voltage error. A slower loop lets the capacitor carry more of a short fluctuation. Compare six nominal DC voltage loop design frequencies.','If you slow the loop, what is likely to increase?',['Shaft torque','DC voltage swing'],1,'A larger share of the energy mismatch stays on the DC link.','Suppose a hypothetical DC deviation limit is 0.60%. Which tested choice gives the smallest shaft peak within that limit?','9 Hz meets this particular constraint at 0.585% and gives a 14.88% torque deviation. Both 3 and 6 Hz exceed the limit. Lower forcing does not establish improved modal damping. Check stability, recovery, current limits, equipment duty and supplier approval before considering changes.'],
['Offset the two workloads','Keep the 18 Hz controller. Shift the entire burst of the second group. Each group contributes 6 MW of oscillation amplitude in time. Compare campus power first, then shaft torque. Change the tone to check whether timing transfers.','At 15.8 Hz, which delay gets closest to cancellation?',['32 ms','63 ms'],0,'One period is about 63.3 ms. A half-period separates the groups by nearly 180°.','Does the same offset work as well at 12 Hz? Explain the difference between the steady tone and the peak of the complete event.','At 32 ms, campus peaks fall from 15.01 to 1.85 MW at 15.8 Hz and from 14.80 to 5.27 MW at 12 Hz. The equal sinusoid sum has amplitude fraction |cos(π f Δt)| with Δt in seconds. The tapered edges do not overlap exactly. Check scheduler flexibility, throughput, other tones and harmonics.'],
['Size and time active support','Keep the 18 Hz UPS design. Use a shunt active-current model inspired by an E-STATCOM with storage. It follows changes in the UPS direct-axis current. The command is clipped, then filtered. The limit is expressed as equivalent MW at nominal voltage. The time constant describes first-order response, not a pure delay.','At the same current ceiling, which setting should follow the burst more closely?',['20 ms','3 ms'],1,'A shorter time constant attenuates and shifts the 15.8 Hz command less.','Can the larger current setting perform worse than the smaller one? What else would you ask the supplier to demonstrate?','Yes. The 16 MW-equivalent setting at 20 ms leaves 18.50% shaft deviation versus 11.46% for 6 at 3 ms. Check headroom in both directions, reactive current sharing, energy recovery, losses and control stability. The proxy has no independent reactive command, storage controller or enforced state-of-charge limit. These results cannot specify a device.']
];
let lab,k,ref,frame,start,from;
function select(id,label,items,def){return '<label>'+label+'<select id="'+id+'">'+items.map(([val,text])=>'<option value="'+val+'" '+(val===def?'selected':'')+'>'+text+'</option>').join('')+'</select></label>'}
function enter(){
 stop();lab=['#lab-46','#lab-47','#lab-48'].indexOf(location.hash);if(lab<0)lab=0;
 document.querySelectorAll('nav a').forEach((a,i)=>{if(i===lab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 const [name,text,q,answers,right,why,task,note]=lessons[lab];document.title='Lab '+(46+lab)+' · '+name;
 put('name',name);put('setup',text);put('question',q);put('answer','');put('prompt',task);put('explain',note);put('choices','');
 document.querySelectorAll('details').forEach(d=>d.open=false);
 answers.forEach((a,i)=>{let btn=document.createElement('button');btn.textContent=a;btn.onclick=()=>{for(let b of el('choices').children)b.setAttribute('aria-pressed',String(b===btn));put('answer',(i===right?'Correct. ':'Try again. ')+why)};el('choices').append(btn)});
 el('zoom').hidden=lab!==0;
 el('controls').innerHTML=lab===0?select('tune','DC controller design',Object.entries({Fast:'18 Hz',T15:'15 Hz',T12:'12 Hz',T9:'9 Hz',T6:'6 Hz',Slow:'3 Hz'}),'Slow'):lab===1?select('tone','IT tone',[['15.8','15.8 Hz'],['12','12 Hz']],'15.8')+select('delay','Second group offset',[['Fast','0 ms'],['D16','16 ms'],['D32','32 ms'],['D63','63 ms']],'D32'):select('limit','Current ceiling at 1 pu',[['0','Off'],['6','6 MW equivalent'],['16','16 MW equivalent']],'16')+select('lag','Time constant',[['3','3 ms'],['20','20 ms']],'3');
 el('controls').onchange=update;el('time').value=2025;update()
}
function update(){
 stop();let other=lab===1&&el('tone').value==='12';ref=other?'Fresh':'Fast';
 if(lab===1){let d=el('delay');for(let opt of d.options)opt.disabled=other&&['D16','D63'].includes(opt.value);if(d.selectedOptions[0].disabled)d.value='D32'}
 if(lab===2)el('lag').disabled=el('limit').value==='0';
 k=lab===0?el('tune').value:lab===1?(other?(el('delay').value==='D32'?'Transfer':'Fresh'):el('delay').value):(el('limit').value==='0'?'Fast':'S'+el('limit').value+'L'+el('lag').value);
 let before=['18 Hz','0 ms','Off'][lab],after=lab===2?(k===ref?'Off':el('limit').value+' MW eq · '+el('lag').value+' ms'):el(lab?'delay':'tune').selectedOptions[0].text;
 put('base',before);put('alt',after);put('compare',(other?'12':'15.8')+' Hz workload · '+before+' → '+after);
 let a=peaks[ref],b=peaks[k];
 el('body').innerHTML=['Campus · MW','DC · % nominal','Shaft · % base'].map((x,i)=>'<tr><th scope="row">'+x+'</th><td>'+fmt(a[i],3)+'</td><td>'+fmt(b[i],3)+'</td></tr>').join('');
 let t=k===ref?'Same run on both sides. Choose a different setting.':'Peak shaft torque deviation falls by '+fmt(100*(1-b[2]/a[2]),1)+'%. ';
 if(lab===2&&k!==ref)t+='Peak delivered or absorbed power is '+fmt(b[3],3)+' MW at actual voltage. The largest absolute energy change is '+fmt(b[4],3)+' MJ (integrated MW over seconds). This passes an illustrative ±1 MJ check after the run.';
 if(lab===1)t+=' The last burst ends at '+fmt(3+parseFloat(after)/1000,3)+' s.'+(other?' Only the 0 and 32 ms runs are available at 12 Hz.':'');
 if(lab===0&&k!==ref)t+=' DC voltage deviation rises. Check the permissible swing before selecting a setting.';
 put('result',t);put('key','Dashed orange · '+before+'     /     Solid mint · '+after+'     /     Time in seconds · shaded burst ends at '+fmt(3+(lab===1?parseInt(after)/1000:0),3)+' s');
 el('links').innerHTML=[...new Set([ref,k])].map(id=>'<a download href="csv/'+id+'.csv">Download '+id+' CSV</a>').join(' · ');
 draw()
}
function prep(id){let c=el(id),w=c.clientWidth,h=c.clientHeight,r=window.devicePixelRatio||1;c.width=w*r;c.height=h*r;let g=c.getContext('2d');g.scale(r,r);g.font='13px Segoe UI, sans-serif';return [g,w,h]}
function line(g,x,y,X,Y,color){g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function draw(){
 const [g,w]=prep('plot'),t=+el('time').value,x=i=>45+(w-58)*i/7000, end=3000+(lab===1?parseInt(el('alt').textContent):0);
 let names=['Campus ΔMW','DC voltage Δ%','LP-B shaft torque Δ%'],units=[' MW','%','%'],read=[];
 names.forEach((name,j)=>{
 let top=25+j*130,mid=top+48,lim=[16,.7,22][j];g.fillStyle='#ffffff';g.fillText(name,0,top-8);
 g.fillStyle='#174756';g.fillRect(x(1000),top,x(end)-x(1000),96);
 g.fillStyle='white';
 for(let sign of [-1,0,1]){let y=mid-sign*48;line(g,45,y,w-13,y,'#42616b');g.fillText(String(sign*lim),0,y+4)}
 line(g,x(end),top,x(end),top+96,'#c7d5d9');
 for(let id of [ref,k]){let base=id===ref&&k!==ref;g.strokeStyle=base?'#ffc38c':'#6ef5d6';g.setLineDash(base?[5,3]:[]);g.beginPath();let vals=waves[id][j];for(let i=0;i<=7000;i+=2)g.lineTo(x(i),mid-vals[i]*48/lim);g.stroke();g.setLineDash([])}
 line(g,x(t),top,x(t),top+96,'white');
 read.push(name.split(' Δ')[0]+' &nbsp; '+fmt(waves[ref][j][t],3)+' → '+fmt(waves[k][j][t],3)+units[j])
 });
 g.fillStyle='white';for(let i=0;i<=7;i++)g.fillText(i+'',x(i*1000)-3,404);
 put('stamp',fmt(t/1000,3)+' s');el('live').innerHTML=read.join('<br>')+(lab===2?'<br>Support · '+fmt(k===ref?0:waves[k][3][t],3)+' MW (+ injects)':'');
 if(!lab)balance()
}
function balance(){
 let [g,w]=prep('power'),t=+el('instant').value,x=i=>32+(w-44)*(i-1950)/150,it=i=>240+12*Math.sin(2*Math.PI*15.8*(i*.001-1)),out=[];
 ['Fast','Slow'].forEach((id,j)=>{let mid=67+119*j,y=v=>mid-(v-240)*2.65,u=i=>240+waves[id][3][i];g.fillStyle='#123a45';g.fillText((j?'3':'18')+' Hz · solid input / dashed IT (MW)',0,mid-48);
 for(let p of [228,240,252]){line(g,32,y(p),w-12,y(p),'#aac6c1');g.fillText(p+'',1,y(p)+4)}
 for(let i=1950;i<2100;i++){g.fillStyle=it(i)>u(i)?'#89d6c6':'#cab8ee';g.fillRect(x(i),y(it(i)),x(i+1)-x(i)+.4,y(u(i))-y(it(i)))}
 for(let f of [it,u]){g.setLineDash(f===it?[4,3]:[]);g.strokeStyle=f===it?'#25323d':'#00675c';g.lineWidth=1.8;g.beginPath();for(let i=1950;i<=2100;i++)g.lineTo(x(i),y(f(i)));g.stroke();g.setLineDash([]);g.lineWidth=1}
 line(g,x(t),mid-42,x(t),mid+42,'#9b380a');let gap=it(t)-u(t);out.push((j?'3':'18')+' Hz · Input '+fmt(u(t),2)+' MW · capacitor '+(Math.abs(gap)<.005?'≈ 0 MW':(gap>0?'supplies ':'absorbs ')+fmt(Math.abs(gap),2)+' MW'))});
 g.fillStyle='#123a45';g.fillText('1.950 s',32,246);g.fillText('2.100 s',w-59,246);put('now',fmt(t/1000,3)+' s');el('balance').innerHTML='IT demand '+fmt(it(t),2)+' MW · mint discharges, purple charges<br>'+out.join('<br>')
}
function stop(){cancelAnimationFrame(frame);frame=0;put('play','Play ½×')}
function tick(now){let v=Math.min(7000,from+(now-start)*.5);el('time').value=Math.round(v);draw();if(v<7000)frame=requestAnimationFrame(tick);else stop()}
el('play').onclick=()=>{if(frame)return stop();from=+el('time').value%7000;start=performance.now();put('play','Pause');frame=requestAnimationFrame(tick)};
el('after').onclick=()=>{stop();el('time').value=4000;draw()};el('time').oninput=()=>{stop();draw()};el('instant').oninput=balance;
window.addEventListener('resize',draw);window.addEventListener('hashchange',enter);enter();
