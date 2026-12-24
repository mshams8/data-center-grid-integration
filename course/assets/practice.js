"use strict";
(() => {
  const $=s=>document.querySelector(s);
  const {entries,course,terms}=window.DCGI;
  const file=location.pathname.split("/").pop();
  const item=entries.find(e=>e.file===file);
  if(!item?.number)return;
  const panel=$(".practice");
  const key="dcgi-work:"+(course?"course":"book")+":"+new URL("./",location.href).pathname+":"+item.number;
  const msg=$("#work-status");
  let data={},keep=true;
  try {data=JSON.parse(localStorage.getItem(key)||"{}")||{};}catch{keep=false}
  const draft=$("#decision-draft");
  const warn=()=>{
    if(msg)msg.textContent="This browser is blocking saved work. Keep this page open or download your memo.";
    if(draft)$("#draft-status").textContent="Draft on this page only. Download a copy before leaving.";
  };
  function save(){
    try{
      if(!keep)throw Error();
      localStorage.setItem(key,JSON.stringify(data));
      if(msg)msg.textContent="Saved in this browser. Use the completion button when you’re ready.";
    }catch{keep=false;warn()}
  }
  if(!keep)warn();
  if(panel){
    const prompt=$(".forecast"),opts=[...panel.querySelectorAll("[data-guess]")];
    const hint=$(".pick-hint"),verdict=$(".verdict");
    const correct=+prompt.dataset.answer,metric=JSON.parse(prompt.dataset.metric);
    const skip=$(".skip-pick"), retry=$(".retry-pick");
    function revealResults(show){
      panel.classList.toggle("needs-forecast",!show);
      skip.hidden=show;retry.hidden=!show;
    }
    const choose=i=>{
      delete data.skipped;
      revealResults(true);
      opts.forEach((b,k)=>b.setAttribute("aria-pressed",String(k===i)));
      $(".retry-pick").hidden=false;
      hint.textContent="Prediction selected. Try the change below, then compare your reasoning.";
      verdict.textContent=i===correct?"Your prediction fits the stated case.":"Revisit your prediction. The original inputs support “"+opts[correct].textContent+"”.";
    };
    const prior=data.predictedText||JSON.parse(prompt.dataset.legacy)[data.prediction];
    const restored=opts.findIndex(b=>b.textContent===prior);
    opts.forEach((btn,i)=>btn.onclick=()=>{data.predictedText=btn.textContent;delete data.prediction;choose(i);save()});
    function explore(){
      revealResults(true);
      hint.textContent="Explore the chart now. You can return to the prediction at any time.";
    }
    skip.onclick=()=>{data.skipped=true;explore();save();retry.focus({preventScroll:true})};
    if(new URLSearchParams(location.search).get('mode')==='explore')explore();
    else if(restored>=0)choose(restored);
    else if(data.skipped)explore();
    else revealResults(false);
    $(".retry-pick").onclick=()=>{
      delete data.prediction;delete data.predictedText;delete data.skipped;revealResults(false);
      if(document.activeElement===retry)opts[0].focus({preventScroll:true});
      opts.forEach(b=>b.setAttribute("aria-pressed","false"));
      verdict.textContent="";hint.textContent="Choose a prediction, then test it below.";
      $(".retry-pick").hidden=true;$(".why-case").open=false;$(".transfer").open=false;save();
    };
    const out=$(".live-change");
    if(metric){
      const [name,label,unit]=metric;
      const fmt=x=>x.toLocaleString("en-US",{maximumFractionDigits:2});
      let first;
      panel.addEventListener("lab-values",event=>{
        const {r,c,base,changes}=event.detail;
        const standard=Object.keys(base).every(k=>base[k]===c[k]);
        const comparison=Object.keys(base).every(k=>c[k]===(changes[k]??base[k]));
        if(standard)first=r[name];
        const value=r[name];
        const prefix=standard?"Starting case":comparison?"Comparison":"Your settings";
        if(name==="saving_million" && r.gap_MW>0){
          out.textContent=prefix+" · Four-year deferral is infeasible. Relief first falls short in Year "+r.covered_years+". Year 3 needs "+fmt(r.gap_MW)+" MW more relief.";
          return;
        }
        const prior=first===undefined||standard?"":Math.abs(value-first)<1e-8?" · unchanged from the start":
          " · "+fmt(Math.abs(value-first))+" "+unit+(value>first?" higher":" lower")+" than at the start";
        out.textContent=prefix+" · "+label+" "+fmt(value)+" "+unit+prior;
        if(name==="shortfall_MW"){
          if(!c.onsite_MW)out.textContent=prefix+" · "+(r.base_shortfall_MW?"Existing overload "+fmt(r.base_shortfall_MW)+" MW.":"The path is within its limit.")+" No generator is online.";
          else if(r.base_shortfall_MW>0)out.textContent=prefix+" · Existing overload "+fmt(r.base_shortfall_MW)+" MW · Post-trip excess "+fmt(r.shortfall_MW)+" MW. Resolve the starting overload first.";
        }
        if(name==="saving_million"){
          const valueText=Math.abs(value)<0.01?"US$"+fmt(Math.round(Math.abs(value)*1e6)):"US$"+fmt(Math.abs(value))+" million";
          if(value<0)out.textContent=prefix+" · Building now costs "+valueText+" less."+(prior?" Net saving"+prior+".":"");
          else if(Math.abs(value)<0.01)out.textContent=prefix+" · "+(Math.abs(value)<1e-9?"The plans have equal present cost.":"Deferral saves "+valueText+".");
        }
        if(name==="end_ms"&&value===0)out.textContent=prefix+" · No reconnection ramp in this case.";
        if(name==="apparent_Hz"&&r.filtered_peak_MW===0)out.textContent=prefix+" · No measurable tone remains after filtering.";
        $(".verdict").parentElement.querySelector("summary").textContent=(!standard&&!comparison)?"Compare your reasoning for the original inputs":"Compare your reasoning";
      });
    }else{
      const pair=$(".mini-result"), vals=pair.dataset.pair.split(",").map(Number);
      const buttons=[...panel.querySelectorAll(".switch-case button")];
      const update=i=>{
        const change=vals[1]-vals[0];
        buttons.forEach((b,k)=>b.setAttribute("aria-pressed",String(k===i)));
        pair.querySelector("output").textContent=vals[i]+" "+pair.dataset.unit;
        const target=+pair.dataset.target;
        pair.querySelector(".mini-track span").style.width=100*vals[i]/Math.max(...vals,target)+"%";
        const distance=vals[i]-target;
        pair.querySelector(".difference").textContent=distance===0?"At "+pair.dataset.basis+" ("+target+" MW).":Math.abs(distance)+" MW "+(distance>0?"above ":"below ")+pair.dataset.basis+" ("+target+" MW).";
        out.textContent=i?buttons[1].textContent+" · "+Math.abs(change)+" "+pair.dataset.unit+(change>0?" higher":" lower")+" than the starting case.":"Starting case · "+buttons[0].textContent;
      };
      buttons.forEach((b,i)=>b.onclick=()=>update(i));update(0);
      function reveal(){
        if(location.hash==="#practice"){panel.open=true;panel.scrollIntoView({block:"start"})}
      }
      window.addEventListener("hashchange",reveal);
      document.querySelectorAll('a[href="#practice"]').forEach(a=>a.onclick=()=>{panel.open=true});
      reveal();
    }
    const form=$(".lab-question"),field=$("#lab-answer");
    if(form){
      const v=data.numeric;
      if(v&&typeof v.value==="string"&&(v.question===form.querySelector("label").textContent||(!v.question&&![2,4,6,8,10].includes(item.number)))){
        field.value=v.value;
        if(v.checked&&field.value)form.dispatchEvent(new Event("submit",{cancelable:true}));
      }
      field.addEventListener("input",()=>{data.numeric={question:form.querySelector("label").textContent,value:field.value,checked:false};save()});
      form.addEventListener("submit",()=>{data.numeric={question:form.querySelector("label").textContent,value:field.value,checked:true};save()});
    }
  }
  for(const form of document.querySelectorAll("form.quiz")){
    const q=form.id;
    const opts=[...form.querySelectorAll('input[type=radio]')];
    const prev=data[q];
    if(prev&&opts[prev.index]&&prev.question===form.querySelector("legend").textContent){
      opts[prev.index].checked=true;
      if(prev.checked)form.dispatchEvent(new Event("submit",{cancelable:true}));
    }
    function capture(checked){
      data[q]={index:opts.findIndex(el=>el.checked),checked,question:form.querySelector("legend").textContent};save();
    }
    form.addEventListener("change",()=>capture(false));
    form.addEventListener("submit",()=>capture(true));
  }
  function resetChecks(){
    for(const form of document.querySelectorAll("form.quiz")){
      form.reset();form.querySelectorAll("input").forEach(e=>e.checked=false);
      const output=form.querySelector(".feedback");output.replaceChildren();delete output.dataset.ok;
      delete data[form.id];
    }
    save();
  }
  $("#quiz25")?.addEventListener("click",()=>{
    resetChecks(); const k=$("#knowledge");k.scrollIntoView({block:"start"});k.querySelector("input")?.focus({preventScroll:true})
  });
  document.addEventListener("retry-study",()=>{
    resetChecks();
    $(".retry-pick")?.click();
    if($("#lab-answer")){
      $("#lab-answer").value="";
      const out=$(".lab-question [role=status]");out.textContent="";delete out.dataset.correct;
      delete data.numeric;
    }
    save();
  });
  const dialog=$("#definition");
  let lastTermBtn=null;
  if(dialog){
    dialog.addEventListener("close",()=>{
      if(lastTermBtn){lastTermBtn.setAttribute("aria-expanded","false");lastTermBtn.focus({preventScroll:true});lastTermBtn=null;}
    });
  }
  const lookup=(term,trigger)=>{
    if(lastTermBtn)lastTermBtn.setAttribute("aria-expanded","false");
    lastTermBtn=trigger||null;
    if(lastTermBtn)lastTermBtn.setAttribute("aria-expanded","true");
    $("#term-title").textContent=term;
    $("#term-meaning").textContent=terms[term];
    dialog.showModal();
    dialog.querySelector("button").focus();
  };
  const rx=new RegExp("\\b("+Object.keys(terms).sort((a,b)=>b.length-a.length).map(x=>x.replaceAll("+","\\+")).join("|")+")\\b","g");
  const first=new Set();
  // Keep form labels, original figure links, source code and quiz choices intact.
  for(const el of document.querySelectorAll("article .prose > p,article .prose > figure figcaption,article section[aria-label='Lesson explanation'] p,article .case p,article .action p,article #forecast-question,article .mini-body > p,article .lab-task,article .lab-assumptions p,article .reasoning p,article > figure figcaption")){
    const scope=el.closest(".practice,.case,figure,.action")||el.closest("section")||el.parentElement;
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
    for(const node of nodes){
      if(node.parentElement.closest("a,button,code,summary,label,svg"))continue;
      let end=0,frag=document.createDocumentFragment();
      for(const match of node.nodeValue.matchAll(rx)){
        const term=match[0];
        // Link the first occurrence in each self-contained reading unit.
        const name=(scope.id||scope.className||scope.tagName)+"/"+term;
        if(first.has(name))continue;
        first.add(name);
        const btn=document.createElement("button");
        btn.type="button";btn.className="term-link";btn.textContent=term;
        btn.title="Define "+term;btn.setAttribute("aria-label","Define "+term);btn.setAttribute("aria-haspopup","dialog");btn.setAttribute("aria-expanded","false");
        btn.onclick=()=>lookup(term,btn);
        frag.append(node.nodeValue.slice(end,match.index),btn);end=match.index+term.length;
      }
      if(end){frag.append(node.nodeValue.slice(end));node.replaceWith(frag)}
    }
  }
})();
