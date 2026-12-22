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
  document.title = cfg.title + " | Engineering labs";
  el("title").textContent = cfg.title; el("aim").textContent = cfg.aim;
  el("bench").innerHTML = '<p id="equation"></p><div class="columns"><section class="panel"><h2>Set the study case</h2><form id="fields"></form><div id="presets"></div></section><section class="panel"><h2>Response</h2><div id="metrics" class="metrics"></div><div id="plot"></div><p id="status" class="status" role="status"></p><button id="export" type="button" disabled>Download results (CSV)</button></section></div><h2>Interpret the result</h2><p id="read"></p><h2>Model limits</h2><p id="limit"></p><p id="back"></p><details><summary>Read or edit the Python calculation</summary><p>The graph runs the Python below in a local browser worker. Edit it to test a different assumption, then run it again.</p><textarea id="code" aria-label="Python model source" spellcheck="false"></textarea><button id="run" type="button">Run edited Python</button> <a id="download" download>Download original Python</a></details>';
  for (const [key,value] of Object.entries({equation:cfg.eq,read:cfg.read,limit:cfg.limit})) el(key).textContent=value;
  el("back").innerHTML = '<a href="../course/'+cfg.lesson+'.html'+(cfg.source.includes('#disturbance-evidence')?'#disturbance-evidence':'')+'">Open the related lesson</a> · <a href="../'+cfg.source+'">Book and sources: '+cfg.source_title+'</a>';
  if(['storage-coordination','import-recovery'].includes(id)){
    const key=document.createElement('p');
    key.textContent='Solid teal shows grid demand with compensation. Dashed brown shows the same load without it. The CSV contains the compensated trace.';
    key.style.fontSize='0.94rem';
    el('plot').after(key);
  }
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
    const wrap=document.createElement("label");wrap.textContent=label;
    const input=document.createElement("input");input.type="number";input.required=true;
    const range=document.createElement("small");range.textContent="Range "+min+"–"+max+" · default "+value;
    Object.assign(input,{name,min,max,step,value});wrap.append(input,range);form.append(wrap);controls[name]=input;
  }
  form.onsubmit=e=>{e.preventDefault();schedule()};
  const read=()=>Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,v.valueAsNumber]));
  const defaults=Object.fromEntries(cfg.fields.map(([key,,,,,v])=>[key,v]));
  for (const [label,preset] of [["Reset",{}],...(id==="shared-connection"?[["Load loss only · battery idle",{battery_MW:0}]]:[]),[cfg.compare[0],cfg.compare[1]],[cfg.compare[2],cfg.compare[3]]]) {
    const b=document.createElement("button");b.type="button";b.textContent=label;
    b.onclick=()=>{for(const [k,v] of Object.entries({...defaults,...preset}))controls[k].value=v;if(label==="Reset")el("code").value=cfg.source_code;schedule()};el("presets").append(b);
  }
  const replayCase=id==='repeat-reserve'?cfg.replayPreset:null;
  if(replayCase){
    const use=()=>{for(const [key,value] of Object.entries(replayCase))controls[key].value=value};
    const b=document.createElement('button');b.type='button';b.textContent='Recovery replay';b.id='match-replay';
    b.onclick=()=>{use();schedule()};el('presets').append(b);
    const back=document.createElement('a');back.href='../replay.html';back.textContent='Open the Lesson 9 replay';el('back').append(' · ',back);
    if(new URLSearchParams(location.search).get('preset')==='replay')use();
  }
  let loaded,worker,seq=0,last,timer,timeout;
  function workerURL(){
    if (!loaded) loaded=new Promise((resolve,reject)=>{
      const script=document.createElement("script");script.src="../course/assets/python-local.js";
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
    const key=(i,text)=>'<span style="white-space:nowrap"><i style="vertical-align:middle;display:inline-block;width:1.5em;border-top:3px '+['solid #007577','dashed #973811','dotted #694497'][i]+'"></i> '+text+'</span>';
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
    explanation.innerHTML=keys.length?'<div style="display:flex;gap:.35rem .9rem;flex-wrap:wrap;font-size:.9rem">'+keys.map((k,i)=>key(i,k)).join('')+'</div><p style="padding:.75rem;background:#ecf6f2;color:#103c38;border-left:3px solid #006b65">'+message+'</p>':'';
  }
  const fmt=n=>n===null?cfg.null:Number(n.toPrecision(6)).toLocaleString("en-US",{maximumSignificantDigits:6});
  function svgTrace(series, params, metrics, other=[]){
    const ns="http://www.w3.org/2000/svg", svg=document.createElementNS(ns,"svg");
    const w=Math.max(275,Math.min(540,el("plot").clientWidth)),h=300,l=79,r=24,t=18,b=60;
    function add(tag,attrs,value){const e=document.createElementNS(ns,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);if(value!==undefined)e.textContent=value;svg.append(e);return e}
    svg.setAttribute("viewBox","0 0 "+w+" "+h);svg.setAttribute("role","img");svg.setAttribute("aria-label",cfg.unit[1]+" versus "+cfg.unit[0]+". Numerical data are available in the CSV.");
    const xs=series.map(p=>p[0]),ys=series.filter(p=>p[1]!==null).map(p=>p[1]);
    let baseline;
    if(id==='dip-envelope'){xs.push(0);ys.push(0,1)}
    if(id==='source-recovery')baseline=()=>params.threshold_pu;
    if(id==='retain-import')baseline=x=>x<0?100:20+80*Math.min(1,Math.max(0,x-params.duration_ms/1000)/params.return_s);
    if(id==='storage-coordination')baseline=x=>params.swing_MW*Math.sin(2*Math.PI*params.frequency_Hz*x);
    if(id==='import-recovery')baseline=x=>x<0 ? 100 : 100-(80-params.retained_MW)*Math.max(0,1-Math.max(0,x-.2-params.hold_s)/params.return_s);
    if(id==="recovery-clock")ys.push(0,100);
    if(cfg.columns||id==="model-holdout")for(const trace of other)for(const row of trace)ys.push(row[1]);
    if(id==="cooling-shift")ys.push(28);
    if(baseline)ys.push(...xs.map(baseline));
    if(!ys.length){add("text",{x:18,y:50},"No feasible points in the displayed range.");return svg}
    const minX=Math.min(...xs),maxX=Math.max(...xs), low=Math.min(...ys),high=Math.max(...ys);
    const pad=high===low?Math.max(.01,Math.abs(high)*.02):.06*(high-low);
    const minY=id==="impedance-scan" && low>=0 ? 0 : low-pad,maxY=high+pad, X=n=>l+(n-minX)/(maxX-minX||1)*(w-l-r),Y=n=>h-b-(n-minY)/(maxY-minY)*(h-b-t);
    // Ticks at round values (1, 2, 2.5 or 5 × 10ⁿ) inside the plotted range.
    const ticks=(lo,hi)=>{
      const raw=(hi-lo)/5||1,p=10**Math.floor(Math.log10(raw)),f=raw/p,step=(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p,out=[];
      for(let k=Math.ceil(lo/step-1e-9);k*step<=hi+step*1e-9&&out.length<12;k++)out.push(Number((k*step).toPrecision(12))||0);
      return out;
    };
    const label=v=>v.toLocaleString("en-US",{maximumFractionDigits:6});
    for(const yv of ticks(minY,maxY)){
      add("line",{x1:l,x2:w-r,y1:Y(yv),y2:Y(yv),stroke:"#d6e2e1"});
      add("text",{x:l-6,y:Y(yv)+4,"text-anchor":"end","font-size":12},label(yv));
    }
    for(const xv of ticks(minX,maxX))add("text",{x:X(xv),y:h-b+19,"text-anchor":"middle","font-size":12},label(xv));
    add("text",{x:(l+w-r)/2,y:h-18,"text-anchor":"middle","font-size":14},cfg.unit[0]);
    add("text",{transform:"translate(14 "+(h-b+t)/2+") rotate(-90)","text-anchor":"middle","font-size":13},cfg.unit[1]);
    if(baseline){
      const xy=xs.map((x,i)=>[x, ['import-recovery','retain-import'].includes(id)&&i===1?100:baseline(x)]);
      const points=xy.map(([x,y])=>X(x)+','+Y(y)).join(' ');
      add('polyline',{points,fill:'none',stroke:'#9a441e','stroke-width':2.8,'stroke-dasharray':'7 5'});
    }
    let path="",gap=true;for(const [x,y] of series){if(y===null){gap=true;continue}path+=(gap?" M":" L")+X(x)+" "+Y(y);gap=false}
    add("path",{d:path,fill:"none",stroke:"#007577","stroke-width":3});
    if(id==="ohio-dips"){
      for (const [x,y] of series.slice(1)) add("circle",{cx:X(x),cy:Y(y),r:4,fill:"#075b60"});
    }
    if(id==="recovery-clock" && [2,3].includes(metrics["Region (1=A to 4=D)"])){
      const deadline=params.duration_ms/1000+params.restore_s+params.deadline_s;
      add("line",{x1:X(params.duration_ms/1000+params.restore_s),x2:X(deadline),y1:Y(90),y2:Y(90),stroke:"#99470c","stroke-dasharray":"5 3","stroke-width":2});
      add("circle",{cx:X(deadline),cy:Y(metrics["At deadline (MW)"]),r:4,fill:"#99470c"});
    }
    if(id==="shared-connection" && low<0) add("line",{x1:l,x2:w-r,y1:Y(0),y2:Y(0),stroke:"#99470c","stroke-dasharray":"5 4","stroke-width":2});
    if(cfg.columns||id==="model-holdout")other.forEach((data,i)=>add("polyline",{points:data.map(([x,y])=>X(x)+","+Y(y)).join(" "),fill:"none",stroke:i?"#694497":"#973811","stroke-dasharray":i?"2 4":"8 6","stroke-width":2.4}));
    if(["model-holdout","ringdown","cooling-shift"].includes(id)){
      const x=X(params.stop_s??params.minutes??params.duration_ms);
      add("line",{x1:x,x2:x,y1:t,y2:h-b,stroke:"#465364","stroke-width":1.8,"stroke-dasharray":"6 4"});
      if(id==="cooling-shift")add("line",{x1:l,x2:w-r,y1:Y(28),y2:Y(28),stroke:"#973811","stroke-width":2,"stroke-dasharray":"4 4"});
    }
    if(id==="baseline-window"){
      const targetPoint=series.find(a=>a[0]===1);
      if(targetPoint){add("line",{x1:X(1),x2:X(1),y1:t,y2:h-b,stroke:"#455d62","stroke-dasharray":"4 4"});add("circle",{cx:X(1),cy:Y(targetPoint[1]),r:4.4,fill:"white",stroke:"#005957","stroke-width":2.5});}
    }
    let mark;
    if(id==="weak-grid")mark=[params.load_P_pu,metrics["Voltage at selected load (pu)"]];
    if(id==="dip-envelope")mark=[params.duration_ms,params.voltage_pu];
    if(id==="risk-deferral")mark=[params.failure_percent,metrics["Expected saving PV (million USD)"]];
    if(id==="dc-hold-up")mark=[metrics["Time to threshold (ms)"],params.initial_V*params.threshold_percent/100];
    if(id==="sampled-spectrum")mark=[metrics["Largest bin (Hz)"],metrics["Apparent peak amplitude (MW)"]];
    if(id==="frequency-response")mark=series.find(p=>p[0]===params.response_delay_s);
    if(mark?.every(Number.isFinite)){
      const marker=add("circle",{cx:X(mark[0]),cy:Y(mark[1]),r:5,fill:"white",stroke:"#204254","stroke-width":3});
      const label=document.createElementNS(ns,"title");label.textContent=cfg.unit[0]+": "+fmt(mark[0])+", "+cfg.unit[1]+": "+fmt(mark[1]);marker.append(label);
    }
    return svg;
  }
  const paths = (p,q,stock=false)=>document.dispatchEvent(new CustomEvent('path-update',{detail:{id,p,q,stock}}));
  function clear(){
    paths(null,null);
    explanation.replaceChildren();view.clear();++seq;worker?.terminate();worker=null;clearTimeout(timer);clearTimeout(timeout);last=null;exportBtn.disabled=true;
    el("metrics").replaceChildren();el("plot").replaceChildren();
  }
  function schedule(){clear();if(!form.checkValidity()){el("status").textContent="Enter a value within each field’s range.";return}
    el("status").textContent="Calculating…";timer=setTimeout(run,100)}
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
        for(const[k,v]of Object.entries(q.metrics)){const box=document.createElement("div"),val=document.createElement("b");box.textContent=k;val.textContent=fmt(v);box.append(val);el("metrics").append(box)}
        el("plot").replaceChildren(svgTrace(q.series,params,q.metrics,q.other));last={params,q};if(el("code").value===cfg.source_code)describe(q,params);view.draw(params,q);exportBtn.disabled=false;paths(params,q,code===cfg.source_code);
        el("status").textContent="Calculation complete.";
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
    const csv=rows.map(row=>row.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\r\n");
    const a=document.createElement("a"),url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.href=url;a.download=id+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  window.addEventListener("resize",()=>{if(last)el("plot").replaceChildren(svgTrace(last.q.series,last.params,last.q.metrics,last.q.other))});
  form.oninput=schedule;el("code").oninput=()=>{clear();el("status").textContent="Python edited. Run the calculation to update the graph."};
  el("run").onclick=schedule;schedule();
})();
