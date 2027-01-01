"use strict";
(() => {
  const registry = JSON.parse(document.querySelector("#models").textContent);
  const id = new URLSearchParams(location.search).get("lab") || "dc-hold-up";
  const cfg = Object.hasOwn(registry, id) ? registry[id] : null;
  const el = key => document.querySelector("#" + key);
  if (!cfg) {
    el("title").textContent = "Experiment unavailable";
    el("aim").textContent = "Choose an experiment from the engineering labs directory.";
    return;
  }
  cfg.source_code=cfg.source_code.replace(/\r\n?/g,'\n');
  document.title = cfg.title + " | Engineering labs";
  el("title").textContent = cfg.title; el("aim").textContent = cfg.aim;
  document.querySelector('.kicker').textContent='Lab '+String(cfg.number).padStart(2,'0')+' · Python workbench';
  const [metric,target,question,test,yes,no,why]=window.labLessons[id];
  const clean=s=>s.replaceAll('deg C','°C').replace(/\bmw\b/g,'MW');
  const metricName=clean(cfg.outputNames[metric]);
  const unit=metricName.match(/\(([^()]*)\)$/)?.[1]||'';
  let guided=new URLSearchParams(location.search).get('mode')!=='explore', submitted=false, pin=null;
  el('bench').innerHTML=`
    <div class="modes" role="group" aria-label="Study mode"><button id="guide">Guided learning</button><button id="explore">Engineering exploration</button></div>
    <section id="prediction" class="task"><h2>1 · Predict</h2><p>${question}</p><fieldset><legend>${metricName} compared with ${target} ${unit}</legend><div id="choices"></div></fieldset></section>
    <details id="model"><summary>Model and assumptions</summary><p id="equation"></p><h3>Model limits</h3><p id="limit"></p></details>
    <div id="presets" role="group" aria-label="Study cases"></div>
    <div class="columns">
      <section class="panel"><h2 id="set-title">Set the study case</h2><form id="fields" novalidate></form></section>
      <section class="panel response"><div id="submit"><h2>2 · Run</h2><p>Choose a prediction above. Keep the example inputs or change them before running.</p><button id="calculate" class="primary">Run experiment</button><button id="skip">Skip to explore</button></div>
      <p id="status" class="status" role="status"></p>
      <div id="result" hidden><h2 id="response-title" tabindex="-1">3 · Interpret</h2><p id="verdict"></p>
      <div id="metrics" class="metrics"></div><figure><div id="legend"></div><div id="plot"></div></figure>
      <p id="read"></p><div id="compare"></div><button id="pin">Save as baseline</button><button id="unpin" hidden>Clear baseline</button><button id="export" type="button" disabled>Download results (CSV)</button> <button id="share-scenario" type="button">Copy scenario link</button> <span id="share-status" class="status" role="status" aria-live="polite"></span>
      <section id="check" class="task"><h2>4 · Check</h2><p>${test}</p><div id="answers"></div><p id="feedback" role="status"></p><button id="again">Predict again</button><button id="more">Explore variants</button></section></div></section>
    </div>
    <p id="back"></p><details id="editor"><summary>Read or edit the Python calculation</summary><p>Python runs locally in a browser worker. Running an edit opens engineering exploration. Reset restores the original code and inputs.</p><textarea id="code" aria-label="Python model source" spellcheck="false"></textarea><button id="run" type="button">Run edited Python</button> <a id="download" download>Download original Python</a></details>`;
  const choices=['Below','Equal','Above'];
  if(['weak-grid','dc-hold-up','dip-envelope','recovery-clock'].includes(id))choices.push(cfg.null);
  choices.forEach((text,i)=>{
    const label=document.createElement('label');
    label.innerHTML='<input type="radio" name="prediction" value="'+i+'">'+text;
    el('choices').append(label);
  });
  for(const answer of (cfg.number%2?[yes,no]:[no,yes])){
    const b=document.createElement('button');b.textContent=answer;
    b.onclick=()=>{
      el('feedback').textContent=(answer===yes?'Correct. ':'Try again. ')+why;
      for(const item of el('answers').children)item.setAttribute('aria-pressed',item===b);
    };el('answers').append(b);
  }
  for (const [key,value] of Object.entries({equation:cfg.eq,read:cfg.read,limit:cfg.limit})) el(key).textContent=value;
  el("back").innerHTML = '<a href="../course/'+cfg.lesson+'.html'+(cfg.source.includes('#disturbance-evidence')?'#disturbance-evidence':'')+'">Open the related lesson</a> · <a href="../'+cfg.source+'">Book and sources: '+cfg.source_title+'</a>';
  if (cfg.chapter && ['storage-coordination','import-recovery','voltage-fluctuation'].includes(id)) {
    const back=el("back").querySelector("a");
    back.href+="#"+id;
    back.textContent="Return to Lesson "+cfg.chapter;
  }
  const reference=document.createElement("a");reference.href=cfg.reading[1];reference.textContent=cfg.reading[0];
  el("back").append(" · ",reference);
  el("download").href="python/"+id+".py"; el("code").value=cfg.source_code;
  if(['dip-envelope','source-recovery','repeat-reserve','retain-import'].includes(id)){
    const note=document.createElement('p');
    note.textContent=({'dip-envelope':'Dot = selected dip. The line shows timer expiry. No cessation to the left of the minimum timer or at 0.80 pu and above.','source-recovery':'Dashed line = chosen voltage target. Check it at one second and after full current returns.','repeat-reserve':'Falling segments supply IT. Rising segments restore reserve between dips.','retain-import':'Solid = retained input. Dashed = full cessation. CSV reports the retained case.'})[id];
    el('plot').after(note);
  }
  const view = window.studyPanel(id,cfg);
  const context=document.querySelector('#model .disturbance, #model .study-hint');
  if(context){
    if(id==='ohio-dips')el('prediction').before(context);
    else el('read').before(context);
  }
  if(id==='retain-import'){
    const output=document.createElement('p');
    output.setAttribute('aria-live','polite');
    el('plot').after(output);
    view.clear=()=>output.replaceChildren();
    view.draw=(p,result)=>{
      if(el('code').value.trim()!==cfg.source_code.trim())return;
      const v=Math.min(1,p.voltage_pu+p.support_pu);
      const active=(result.metrics["Campus during dip (MW)"]-20)/(80*v);
      output.textContent='During the dip, the UPS draws '+Math.hypot(active,p.reactive_pu).toFixed(3)+' pu current at '+v.toFixed(2)+' pu voltage. The battery supplies '+result.metrics["Battery peak (MW)"].toFixed(1)+' MW and then ramps down to zero. Check both current and energy limits.';
    };
  }
  const form=el("fields"), exportBtn=el("export"), controls={};
  for (const [name,label,min,max,step,value] of cfg.fields) {
    if(name==='bypass'){
      const seg=document.createElement('fieldset');
      seg.innerHTML='<legend>UPS path</legend><label><input name="bypass" type="radio" value="0" checked>Online</label><label><input name="bypass" type="radio" value="1">Bypass</label>';
      form.append(seg);controls[name]=form.elements.namedItem(name);continue;
    }
    const wrap=document.createElement("label");wrap.textContent=label;
    const input=document.createElement("input");input.type="number";input.required=true;
    const range=document.createElement("small");range.dataset.default=range.textContent="Range "+min+"–"+max+" · default "+value;
    Object.assign(input,{name,min,max,step,value});wrap.append(input,range);form.append(wrap);controls[name]=input;
  }
  form.onsubmit=e=>{e.preventDefault();guided?predict():schedule()};
  const read=()=>Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,Number(v.value)]));
  const defaults=Object.fromEntries(cfg.fields.map(([key,,,,,v])=>[key,v]));
  // Hydrate optional shareable scenario parameters (?v_<field>=<value>), validated against control bounds.
  const initParams=new URLSearchParams(location.search);
  let hasSharedValues=false;
  for(const [name,,min,max] of cfg.fields){
    const raw=initParams.get('v_'+name);
    if(raw===null || !raw.trim() || !Number.isFinite(Number(raw)))continue;
    const value=Number(raw),ctrl=controls[name];
    if(value<min || value>max)continue;
    if(name==='bypass'){
      if(value!==0 && value!==1)continue;
      ctrl.value=String(value);
    }else{
      ctrl.value=String(value);
      if(!ctrl.validity.valid){ctrl.value=String(defaults[name]);continue;}
    }
    hasSharedValues=true;
  }
  if(hasSharedValues)guided=false;
  for (const [label,preset] of [["Reset",{}],...(id==="shared-connection"?[["Load loss only · battery idle",{battery_MW:0}]]:[]),[cfg.compare[0],cfg.compare[1]],[cfg.compare[2],cfg.compare[3]]]) {
    const b=document.createElement("button");b.type="button";b.textContent=label;
    b.onclick=()=>{for(const [k,v] of Object.entries({...defaults,...preset}))controls[k].value=v;if(label==="Reset")el("code").value=cfg.source_code;change()};el("presets").append(b);
  }
  if(id==='recovery-balance'){
    const delayed=document.createElement('button');delayed.type='button';delayed.textContent='Stop 0.5 s late';
    delayed.onclick=()=>{for(const [k,v] of Object.entries({...defaults,charge_s:10,stop_delay_s:0.5}))controls[k].value=v;change()};el('presets').append(delayed);
    const meter=document.createElement('a');meter.href='../replay.html#meter';meter.textContent='What does the meter miss? Try the original schedule';
    el('back').append(' · ',meter);
  }
  const replayCase=id==='repeat-reserve'?cfg.replayPreset:null;
  if(replayCase){
    const use=()=>{for(const [key,value] of Object.entries(replayCase))controls[key].value=value};
    const b=document.createElement('button');b.type='button';b.textContent='Recovery replay';b.id='match-replay';
    b.onclick=()=>{use();change()};el('presets').append(b);
    const back=document.createElement('a');back.href='../replay.html';back.textContent='Open the Lesson 9 replay';el('back').append(' · ',back);
    if(!hasSharedValues && initParams.get('preset')==='replay')use();
  }
  let loaded,worker,seq=0,last,timer,timeout;
  function workerURL(){
    if (!loaded) loaded=new Promise((resolve,reject)=>{
      const script=document.createElement("script");script.src="../assets/python-local.js";
      script.onerror=()=>{loaded=undefined;reject(Error("The local Python engine could not load."))};
      script.onload=()=>{
        const receiver='self.onmessage=async ({data})=>{try{Sk.configure({__future__:Sk.python3,execLimit:6000,output:()=>{},read:n=>{if(!Object.prototype.hasOwnProperty.call(Sk.builtinFiles.files,n))throw Error("Unavailable import");return Sk.builtinFiles.files[n]}});const m=await Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody("<lab>",false,data,true));self.postMessage({result:Sk.ffi.remapToJs(m.$d.result)})}catch(e){self.postMessage({error:String(e)})}};';
        resolve(URL.createObjectURL(new Blob([window.labPythonSource,"\n",receiver],{type:"text/javascript"})));
      };document.head.append(script);
    });return loaded;
  }
  const explanation=document.createElement('div');explanation.id='live-reading';
  el('plot').after(explanation);
  function describe(q,p){
    if(replayCase&&Object.entries(replayCase).every(([k,v])=>p[k]===v)){
      const m=q.metrics, remaining=m['Reserve before third dip (kWh)'], required=m['Per dip (kWh)'];
      explanation.innerHTML='<p style="padding:.9rem;background:#edf5f1;border-left:4px solid #00675f"><b>Lesson 9 · Recovery replay</b><br>Dips start at 0 and 12 s. Each lasts 0.5 s, leaving 11.5 s between them. A third dip at 24 s is a hypothetical extension. The remaining '+remaining.toFixed(2)+' kWh covers '+(3.6*remaining/p.deficit_MW).toFixed(3)+' s at 80 MW, leaving '+(required-remaining).toFixed(2)+' kWh unmet.</p>';
      return;
    }
    if(!['recovery-balance','baseline-window','recovery-clock'].includes(id))return;
    const m=q.metrics;
    let message='',keys=[];
    if(id==='baseline-window'){
      keys=['Grid import','Last-sample target','Mean target'];
      const verdict=n=>Math.abs(n)<1e-8?'meets the target exactly':n<0?'falls short by '+fmt(-n)+' MW':'clears the target by '+fmt(n)+' MW';
      message='At 1 s, '+p.restored_MW+' MW '+verdict(m['Margin vs last (MW)'])+' against the last sample and '+verdict(m['Margin vs mean (MW)'])+' against the window mean.';
      if(Math.abs(m['Margin vs last (MW)']-m['Margin vs mean (MW)'])<1e-8)message+=' The two target lines overlap.';
    } else if(id==='recovery-balance'){
      keys=['Grid import','Cooling','Charging'];
      const peak=m['Peak grid import (MW)'],secs=m['Seconds above 100 MW'];
      message=(secs>0?'Import exceeds 100 MW for '+fmt(secs)+' s and peaks at '+fmt(peak)+' MW.':'Import stays at or below 100 MW.')+' The charging energy goes to a separate battery. Check UPS reserve independently.';
    } else if([2,3].includes(m['Region (1=A to 4=D)'])){
      keys=['Grid import','90 MW target'];
      message='Fault clears at '+fmt(p.duration_ms/1000)+' s. Voltage recovers at '+fmt(m['Clock start from onset (s)'])+' s. '+(p.retained_MW>=90?'Import stays at or above 90 MW throughout.':'Import reaches 90 MW at '+fmt(m['Clock start from onset (s)']+m['Seconds to 90 MW after recovery'])+' s from onset.');
    }
    explanation.innerHTML=keys.length?'<p style="padding:.75rem;background:#ecf6f2;color:#103c38;border-left:3px solid #006b65">'+message+'</p>':'';
  }
  const fmt=(n,k='')=>n==null?cfg.null:new Intl.NumberFormat('en-US',{maximumSignificantDigits:/Hz\)/.test(k)&&Math.abs(n)>50?6:3}).format(Math.abs(n)<1e-12?0:n);
  function svgTrace(series,params,metrics,other=[]){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
    const w=Math.max(265,el('plot').clientWidth),h=336,l=72,r=30,t=19,b=64;
    function add(tag,attrs,value,parent=svg){const e=document.createElementNS(ns,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);if(value!==undefined)e.textContent=value;parent.append(e);return e}
    svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.setAttribute('role','img');svg.setAttribute('aria-label',cfg.unit[1]+' versus '+cfg.unit[0]+'. See numerical data in CSV.');
    const legend=el('legend');legend.replaceChildren();
    const traces=[],dots=[],labels=[];
    const trace=(data,name,color='#007577',dash='')=>traces.push({data,name,color,dash});
    const dot=(point,name)=>{if(point?.every(Number.isFinite))dots.push({point,name})};
    trace(series,({'model-holdout':'Averaged EMT','dip-envelope':'Timer boundary','retain-import':'Retained input','storage-coordination':'With storage','import-recovery':'With charging'})[id]||cfg.unit[1]);
    const names=cfg.columns||['Single wait','Two zones'];
    other.forEach((s,i)=>trace(s,names[i],i?'#694497':'#973811',i?'2 4':'8 5'));
    const ref=(name,f)=>trace(series.map(([x],i)=>[x,f(x,i)]),name,'#99470c','8 5');
    if(id==='retain-import')ref('Full cessation',(x,i)=>x<0||i===1?100:20+80*Math.min(1,Math.max(0,x-params.duration_ms/1000)/params.return_s));
    if(id==='storage-coordination')ref('Without storage',x=>params.swing_MW*Math.sin(2*Math.PI*params.frequency_Hz*x));
    if(id==='import-recovery')ref('Without charging',(x,i)=>x<0||i===1?100:100-(80-params.retained_MW)*Math.max(0,1-Math.max(0,x-.2-params.hold_s)/params.return_s));
    if(pin)trace(pin.q.series,'Saved baseline','#305a96','12 4 2 4');
    if(id==='weak-grid')dot([params.load_P_pu,metrics['Voltage at selected load (pu)']],'Selected load');
    if(id==='dip-envelope')dot([params.duration_ms,params.voltage_pu],'Selected dip');
    if(id==='risk-deferral')dot([params.failure_percent,metrics['Expected saving PV (million USD)']],'Selected probability');
    if(id==='dc-hold-up')dot([metrics['Time to threshold (ms)'],params.initial_V*params.threshold_percent/100],'Cutoff');
    if(id==='sampled-spectrum')dot([metrics['Largest bin (Hz)'],metrics['Apparent peak amplitude (MW)']],'Largest bin');
    if(id==='frequency-response')dot(series.find(p=>p[0]===params.response_delay_s),'Response starts');
    if(id==='baseline-window')dot(series.find(p=>p[0]===1),'Decision at 1 s');
    if(id==='ohio-dips')for(const p of series.slice(1))dot(p,'Dip end');
    if(id==='recovery-clock'&&[2,3].includes(metrics['Region (1=A to 4=D)'])){
      const start=params.duration_ms/1000+params.restore_s;
      dot([start+params.deadline_s,metrics['At deadline (MW)']],'Recovery deadline');
      labels.push([90,'90 MW target',start,start+params.deadline_s]);
    }
    if(id==='source-recovery')labels.push([params.threshold_pu,params.threshold_pu+' pu target']);
    if(id==='cooling-shift')labels.push([28,'28 °C limit']);
    if(id==='shared-connection')labels.push([0,'0 MW']);
    const xs=[],ys=[];
    for(const {data}of traces)for(const [x,y] of data){xs.push(x);if(y!=null)ys.push(y)}
    for(const {point:[x,y]}of dots){xs.push(x);ys.push(y)}
    for(const [y]of labels)ys.push(y);
    if(id==='dip-envelope'){xs.push(0);ys.push(0,1)}
    if(!ys.length){add('text',{x:6,y:50,'font-size':12},'No feasible points in this range.');return svg}
    function scale(values,count,vertical){
      const lo=values.reduce((a,b)=>Math.min(a,b)),hi=values.reduce((a,b)=>Math.max(a,b));
      if(vertical&&id==='ohio-dips'&&lo>=0){
        const step=Math.max(1,Math.ceil(hi/count)),top=Math.max(3,Math.ceil(hi/step)*step);
        const ticks=[];for(let k=0;k<=top;k+=step)ticks.push(k);
        return [-.05*top,1.05*top,ticks];
      }
      const span=hi-lo,margin=span===0?Math.max(Math.abs(lo)*.05,.05):span*.05;
      const raw=(span+2*margin)/count,p=10**Math.floor(Math.log10(raw)),f=raw/p;
      const step=(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p;
      const zeroFloor=lo>=0&&id==='impedance-scan';
      const a=vertical?Math.max(zeroFloor?0:-Infinity,Math.floor((lo-margin)/step)):Math.ceil(lo/step),z=vertical?Math.ceil((hi+margin)/step):Math.floor(hi/step);
      const ticks=[];for(let k=a;k<=z&&ticks.length<12;k++)ticks.push(+((k*step).toPrecision(10)));
      return [vertical?a*step:lo-margin,vertical?z*step:hi+margin,ticks];
    }
    const [x0,x1,xt]=scale(xs,w<420?3:5,false),[y0,y1,yt]=scale(ys,5,true);
    const X=x=>l+(x-x0)/(x1-x0)*(w-l-r),Y=y=>h-b-(y-y0)/(y1-y0)*(h-b-t);
    const tick=v=>v!==0&&(Math.abs(v)<.0001||Math.abs(v)>99999)?v.toExponential(1):v.toLocaleString('en-US',{maximumFractionDigits:7});
    for(const v of yt){
      add('line',{x1:l,x2:w-r,y1:Y(v),y2:Y(v),stroke:'#d1e1e3'});
      add('text',{x:l-6,y:Y(v)+4,'text-anchor':'end','font-size':12},tick(v));
    }
    for(const v of xt)add('text',{x:X(v),y:h-b+19,'text-anchor':'middle','font-size':12},tick(v));
    add('text',{x:w/2,y:h-14,'text-anchor':'middle','font-size':13},cfg.unit[0]);
    add('text',{transform:'translate(13 '+(h-b+t)/2+') rotate(-90)','text-anchor':'middle','font-size':13},cfg.unit[1]);
    const clip=add('clipPath',{id:'trace-box'});
    add('rect',{x:l,y:t,width:w-l-r,height:h-b-t},undefined,clip);
    const plot=add('g',{'clip-path':'url(#trace-box)'});
    function key(name,color,dash,circle=false){
      const item=document.createElement('span'),sample=document.createElementNS(ns,'svg');sample.setAttribute('viewBox','0 0 38 14');
      if(circle)add('circle',{cx:18,cy:7,r:4,stroke:color,fill:'white','stroke-width':2},undefined,sample);
      else add('line',{x1:0,x2:38,y1:7,y2:7,stroke:color,'stroke-width':3,'stroke-dasharray':dash||'none'},undefined,sample);
      item.append(sample,name);legend.append(item);
    }
    for(const {data,name,color,dash}of traces){
      key(name,color,dash);
      let d='',gap=true;for(const[x,y]of data){if(y==null){gap=true;continue}d+=(gap?' M':' L')+X(x)+' '+Y(y);gap=false}
      add('path',{d,fill:'none',stroke:color,'stroke-dasharray':dash||'none','stroke-width':dash?2.5:3},undefined,plot);
    }
    const event=({'model-holdout':[params.duration_ms,'Clearance'],'ringdown':[params.stop_s,'Forcing ends'],'cooling-shift':[params.minutes,'Recovery starts']})[id];
    if(event){key(event[1],'#465364','5 4');add('line',{x1:X(event[0]),x2:X(event[0]),y1:t,y2:h-b,stroke:'#465364','stroke-width':2,'stroke-dasharray':'5 4'},undefined,plot)}
    for(const [v,name,a=x0,z=x1]of labels){
      key(name,'#973811','7 4');
      add('line',{x1:X(a),x2:X(z),y1:Y(v),y2:Y(v),stroke:'#973811','stroke-width':2,'stroke-dasharray':'7 4'},undefined,plot);
      add('text',{x:id==='source-recovery'?w-r-3:Math.min(w-r-92,X(a)+3),'text-anchor':id==='source-recovery'?'end':'start',y:Y(v)+(Y(v)<t+18?15:-6),stroke:'white','paint-order':'stroke','stroke-width':4,fill:'#813312','font-size':12},name);
    }
    if(dots.length)key(dots[0].name,'#204254','',true);
    for(const {point:[x,y],name}of dots){
      const m=add('circle',{cx:X(x),cy:Y(y),r:4,stroke:'#204254',fill:'white','stroke-width':2.5},undefined,plot);
      add('title',{},name+' · '+cfg.unit[0]+' '+fmt(x)+' · '+cfg.unit[1]+' '+fmt(y),m);
    }
    return svg;
  }
  const paths = (p,q,stock=false)=>document.dispatchEvent(new CustomEvent('path-update',{detail:{id,p,q,stock}}));
  const picked=()=>document.querySelector('#choices :checked');
  function chooseMode(active){
    guided=active;submitted=false;
    el('guide').setAttribute('aria-pressed',guided);
    el('explore').setAttribute('aria-pressed',!guided);
    el('prediction').hidden=el('submit').hidden=el('check').hidden=el('verdict').hidden=!guided;
    el('pin').hidden=guided;
    el('response-title').textContent=guided?'3 · Interpret':'Response';
    if(guided){
      pin=null;el('unpin').hidden=true;el('code').value=cfg.source_code;
      if(picked())picked().checked=false;
      clear();el('result').hidden=true;
    }
    const url=new URL(location.href);if(guided)url.searchParams.delete('mode');else url.searchParams.set('mode','explore');
    history.replaceState({},'',url);
    schedule();
  }
  function showComparison(){
    const box=el('compare');box.replaceChildren();el('unpin').hidden=!pin;
    if(!pin||!last)return;
    const table=document.createElement('table');
    table.innerHTML='<caption>Current case against saved baseline</caption><thead><tr><th>Quantity</th><th>Baseline</th><th>Current</th><th>Change</th></tr></thead>';
    const row=(label,a,b)=>{
      const tr=table.insertRow();
      for(const value of [label,fmt(a),fmt(b),a==null||b==null?'—':fmt(b-a)])tr.insertCell().textContent=value;
    };
    for(const [key,label] of cfg.fields)if(pin.params[key]!==last.params[key])row(label,pin.params[key],last.params[key]);
    for(const [key,value]of Object.entries(last.q.metrics))row(clean(key),pin.q.metrics[key],value);
    box.append(table);
  }
  function redraw(){
    if(!last)return;
    const {q,params}=last;
    el('plot').replaceChildren(svgTrace(q.series,params,q.metrics,q.other));showComparison();
  }
  function showVerdict(q){
    if(!guided)return;
    const v=q.metrics[cfg.outputNames[metric]];
    const idx=v==null?3:Math.abs(v-target)<1e-9?1:v<target?0:2;
    el('verdict').textContent=(idx===Number(picked().value)?'Prediction confirmed. ':'Compare your prediction with the result. ')+metricName+' · '+(v==null?cfg.null:[fmt(v,metricName),unit].filter(Boolean).join(' ')+' ('+choices[idx].toLowerCase()+' '+(idx===1?'to ':'')+[target,unit].filter(String).join(' ')+').' );
    el('feedback').replaceChildren();for(const b of el('answers').children)b.removeAttribute('aria-pressed');
  }
  function cancel(){
    ++seq;worker?.terminate();worker=null;clearTimeout(timer);clearTimeout(timeout);
    exportBtn.disabled=el('pin').disabled=true;
  }
  function clear(){
    paths(null,null);cancel();
    explanation.replaceChildren();view.clear();last=null;
    el('metrics').replaceChildren();el('plot').replaceChildren();el('legend').replaceChildren();
  }
  // Distinguish an intentional run from the automatic preview of a shared case.
  let requested=false;
  function markRequest(e){
    if(e.isTrusted && (e.type==='submit' || e.target.closest('#calculate,#run,#explore,#skip,#more,#fields input,#fields select,#presets button')))
      requested=true;
  }
  for (const type of ['click','input','submit']) document.addEventListener(type,markRequest,true);
  function report(result){
    document.dispatchEvent(new CustomEvent('dcgi:bench',{detail:{id,result}}));
  }
  function schedule(){
    cancel();
    let invalid=false;
    for(const control of Object.values(controls)){
      if(!control.validity)continue;
      const bad=!control.validity.valid;
      control.setAttribute('aria-invalid',bad);invalid||=bad;
      const hint=control.nextElementSibling;
      hint.textContent=bad?'Enter '+control.min+'–'+control.max+' in steps of '+control.step+'.':hint.dataset.default;
    }
    if(invalid){
      el('status').textContent='Check the range of each highlighted input.'+(last?' Showing the last valid result.':'');return;
    }
    if(guided&&!submitted){
      clear();el('result').hidden=true;el('status').textContent='';return;
    }
    if(requested)report(false);
    el('status').textContent='Calculating…';timer=setTimeout(run,80);
  }
  function change(){
    submitted=false;schedule();
  }
  function predict(){
    if(el('code').value!==cfg.source_code){
      el('status').textContent='Use Run edited Python for custom code, or Reset for guided learning.';return;
    }
    if(!picked()){el('status').textContent='Select a prediction first.';el('choices').querySelector('input').focus();return;}
    if(!form.checkValidity()){schedule();form.querySelector(':invalid').focus();return;}
    submitted=true;schedule();
  }
  el('guide').onclick=el('again').onclick=()=>{chooseMode(true);el('prediction').scrollIntoView({block:'center'})};
  el('explore').onclick=el('skip').onclick=el('more').onclick=()=>chooseMode(false);
  el('choices').onchange=change;
  el('calculate').onclick=predict;
  el('pin').onclick=()=>{pin=last;redraw()};
  el('unpin').onclick=()=>{pin=null;redraw()};
  async function run(){
    const ticket=seq,params=read(),code=el("code").value;
    try{
      const url=await workerURL();if(ticket!==seq)return;worker=new Worker(url);
      const stop=()=>{worker.terminate();worker=null;clearTimeout(timeout)};
      worker.onerror=e=>{stop();el("status").textContent=e.message};
      worker.onmessage=({data})=>{
        if(ticket!==seq)return;stop();
        if(data.error){el("status").textContent=data.error;return}
        const q=data.result;
        if((q?.other!==undefined&&(!Array.isArray(q.other)||q.other.length!==2||!q.other.every(series=>Array.isArray(series)&&series.length===q.series?.length&&series.every((p,i)=>Array.isArray(p)&&p[0]===q.series[i][0]&&Number.isFinite(p[1])))))||!q?.metrics||!Array.isArray(q.series)||!q.series.length||
           !Object.values(q.metrics).every(n=>n===null||Number.isFinite(n))||
           !q.series.every(a=>Array.isArray(a)&&Number.isFinite(a[0])&&(a[1]===null||Number.isFinite(a[1])))){
          el("status").textContent="Return metrics and [x,y] points with finite values. Use None for unavailable values.";return;
        }
        el('result').hidden=false;
        el('metrics').replaceChildren();view.clear();explanation.replaceChildren();
        for(const[k,v]of Object.entries(q.metrics)){const box=document.createElement("div"),val=document.createElement("b");box.textContent=clean(k);val.textContent=fmt(v,k);box.append(val);el("metrics").append(box)}
        last={params,q,code};redraw();showVerdict(q);el('pin').disabled=false;
        const stock=code===cfg.source_code;
        el('read').textContent=stock?cfg.read:'Edited Python model. Check that the outputs still use the original units and definitions.';
        if(guided)el('response-title').focus({preventScroll:false});
        if(el("code").value===cfg.source_code)describe(q,params);view.draw(params,q);exportBtn.disabled=false;paths(params,q,code===cfg.source_code);
        el("status").textContent="Calculation complete.";
        if(requested)report(true);
      };
      timeout=setTimeout(()=>{stop();el("status").textContent="Calculation timed out. Reset the model or shorten its loops."},12000);
      worker.postMessage(code+"\ncase = "+JSON.stringify(params)+"\nresult = solve(case)\n");
    }catch(error){if(ticket===seq)el("status").textContent=error.message}
  }
  exportBtn.onclick=()=>{
    if(!last)return;const {params,q}=last;
    const rows=[["Experiment",id],["Input (key includes unit)","Value"],...Object.entries(params),[],["Result","Value"],...Object.entries(q.metrics),[],cfg.unit,...q.series];
    if((cfg.columns||id==="model-holdout")&&q.other){
      const start=rows.indexOf(cfg.unit);
      rows[start]=cfg.columns?[...cfg.unit,...cfg.columns]:[cfg.unit[0],"Averaged EMT (MW)","PERC1-like (MW)","PERC2-like (MW)"];
      q.series.forEach((pair,i)=>rows[start+1+i]=[...pair,q.other[0][i][1],q.other[1][i][1]]);
    }
    if(pin)rows.push([],['Saved baseline',id],...Object.entries(pin.params),[],...Object.entries(pin.q.metrics),[],cfg.unit,...pin.q.series);
    const csv=rows.map(row=>row.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\r\n");
    const a=document.createElement("a"),url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.href=url;a.download=id+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  window.addEventListener('resize',redraw);
  form.oninput=change;
  el('code').oninput=()=>{cancel();el('status').textContent='Python edited. Run the calculation to update the graph.'};
  el('run').onclick=()=>chooseMode(false);
  chooseMode(guided);
  el('share-scenario')?.addEventListener('click',async()=>{
    const out=el('share-status');
    if(!form.reportValidity()){out.textContent='Correct the highlighted input first.';return;}
    const url=new URL('https://mshams8.github.io/data-center-grid-integration/labs/bench.html');
    url.searchParams.set('lab',id);
    url.searchParams.set('mode','explore');
    for(const [k,v] of Object.entries(read()))url.searchParams.set('v_'+k,String(v));
    const note=el('code').value===cfg.source_code?'':' Includes inputs only. Edited Python stays here.';
    try{await navigator.clipboard.writeText(url.href);out.textContent='Scenario link copied.'+note;}
    catch{
      out.textContent='Copy the selected link.'+note;
      const field=document.createElement('input');
      field.readOnly=true;field.value=url.href;field.setAttribute('aria-label','Scenario link');
      out.append(field);field.focus();field.select();return;
    }
    setTimeout(()=>{if(out.textContent)out.textContent='';},3500);
  });
  if(location.hash==='#equation')el('model').open=true;
})();
