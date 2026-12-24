"use strict";
(() => {
 const {entries,course,paths}=window.DCGI;
 const file=location.pathname.split("/").pop(), entry=entries.find(e=>e.file===file);
 const n=entry?.number;
 if(!n)return;
 const $=(q,root=document)=>root.querySelector(q);
 const all=(q,root=document)=>Array.from(root.querySelectorAll(q));
 const dir=new URL("./",location.href).pathname;
 const prefix="dcgi-work:"+(course?"course":"book")+":"+dir+":"+n;
 const slot=prefix+":studio";
 // Book and linked course share only the four-step project. Other work remains scoped to each edition.
 const projectKey="dcgi-connection-case:v1:"+(course?dir.replace(/\/(?:course|standalone)\/$/i,"/"):dir);
 let local=true;
 function read(key){
  try{const o=JSON.parse(localStorage.getItem(key)||"{}");return o&&typeof o==="object"&&!Array.isArray(o)?o:{}}
  catch{local=false;return {}}
 }
 function save(key,o){
  try{if(!local)throw Error();localStorage.setItem(key,JSON.stringify(o));return true}
  catch{local=false;return false}
 }
 const state=read(slot);
 const warning="Storage unavailable. Keep this page open and download your work before leaving.";
 const activity=$(".practice"),lab=$("#experiment"),code=$("#lab-source");
 const msg=document.createElement("p");msg.className="session-note fine";msg.setAttribute("role","status");
 $(".forecast").after(msg);
 function persist(){
  msg.textContent=save(slot,state)?"Saved on this device.":warning;
  if(!local)$(".extra-status").textContent=warning;
 }
 const text=(tag,t,cls)=>{const el=document.createElement(tag);el.textContent=t;if(cls)el.className=cls;return el};
 const btn=(label,fn)=>{const b=text("button",label); b.type="button";b.onclick=fn;return b};
 function download(name,content){
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([content],{type:"text/plain;charset=utf-8"}));a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 }
 const number=s=>/^-?(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?|\.\d+)$/.test(s.trim())?Number(s.replaceAll(",","")):NaN;
 const chart=$(".lab-live");
 const controls=all(".lab-inputs [name]");
 const values=()=>Object.fromEntries(controls.map(el=>[el.name,Number(el.value)]));
 const switchers=all(".switch-case button");
 const activeSwitch=()=>switchers.findIndex(b=>b.getAttribute("aria-pressed")==="true");
 function setInputs(vals){
  for(const el of controls){
   if(!Number.isFinite(vals?.[el.name]))continue;
   const value=String(vals[el.name]);
   if(el.tagName==="SELECT"&&![...el.options].some(o=>o.value===value))continue;
   el.value=value;
  }
  if(activity.open)controls[0].dispatchEvent(new Event("input",{bubbles:true}));
 }
 const bar=document.createElement("div");bar.className="compare-shelf";
 bar.append(text("strong","Compare two cases"),text("p","Save the current chart in A or B. Change an input, save the other case, then compare or restore either one. Python edits stay separate.","fine"));
 const buttons=document.createElement("div");buttons.className="learn-actions";bar.append(buttons);
 const holder=document.createElement("div");bar.append(holder);
 const compareMsg=text("p","","fine");compareMsg.setAttribute("role","status");bar.append(compareMsg);
 (chart||$(".mini-result")).after(bar);
 const labels=()=>Object.fromEntries(controls.map(el=>[el.name,[(el.labels[0]?.firstChild?.textContent||el.name).trim(),el.tagName==="SELECT"?el.selectedOptions[0].text:el.value+" "+el.dataset.unit]]));
 function render(){
  holder.replaceChildren();
  const A=state.A,B=state.B;if(!A&&!B)return;
  const grid=document.createElement("div");grid.className="saved-grid";holder.append(grid);
  for(const key of ["A","B"]){
   const c=state[key],card=document.createElement("div");grid.append(card);
   card.append(text("strong","Case "+key));
   if(!c){card.append(text("p","No case saved yet.","fine"));continue}
   card.append(text("p",c.summary));
   if(c.metrics)card.append(text("p",c.metrics,"fine"));
   const list=document.createElement("details");
   list.append(text("summary","Saved inputs"));
   for(const [name,val] of Object.values(c.labels))list.append(text("p",name+" · "+val,"fine"));
   card.append(list,btn("Restore "+key,()=>{
    if(lab)setInputs(c.values);else switchers[c.choice].click();
    compareMsg.textContent="Case "+key+" restored. The chart uses the original model.";
   }));
  }
  if(A&&B){
   const changes=Object.keys(A.labels).filter(k=>A.labels[k][1]!==B.labels[k]?.[1]).map(k=>A.labels[k][0]+" "+A.labels[k][1]+" → "+B.labels[k][1]);
   holder.append(text("p",changes.length?"A → B · "+changes.join(" • "):"These cases use identical inputs.","fine"));
  }
 }
 for(const key of ["A","B"]){
  const button=btn("Save as "+key,()=>{
   if(chart&&chart.getAttribute("aria-busy")!=="false")return;
   const i=activeSwitch();
   const current=lab?{values:values(),labels:labels(),metrics:all(".lab-meters > div").map(e=>e.firstElementChild.textContent+" "+e.lastElementChild.textContent).join(" · ")}:
    {choice:i,labels:{mode:["Mode",switchers[i].textContent]},metrics:$(".mini-result output").textContent};
   current.summary=$(".live-change").textContent.replace(/^(Your settings|Starting case|Comparison) · /,"");
   state[key]=current;persist();render();
   compareMsg.textContent=local?"Case "+key+" saved in this browser.":warning;
  });
  buttons.append(button);
 }
 buttons.append(btn("Clear saved cases",()=>{
  if(!(state.A||state.B)||!confirm("Clear both saved comparisons for this activity? Your current inputs and Python stay unchanged."))return;
  delete state.A;delete state.B;persist();render();compareMsg.textContent="Saved comparisons cleared.";
 }));
 if(lab){
  const busy=()=>{for(const b of all("button",buttons).slice(0,2))b.disabled=chart.getAttribute("aria-busy")!=="false"||!$(".lab-meters").children.length};
  new MutationObserver(busy).observe(chart,{attributes:true,attributeFilter:["aria-busy"]});busy();
  if(state.inputs)setInputs(state.inputs);
  if(typeof state.python==="string")code.value=state.python;
  const codeStatus=text("p",local?(state.python!==undefined?"Draft restored. Run Python to compare your code.":"Edits stay here until you run them.") : warning,"fine");code.after(codeStatus);
  const rememberCode=()=>{
   if(code.value===code.defaultValue)delete state.python;else state.python=code.value;
   persist();codeStatus.textContent=local?(state.python===undefined?"Original code.":"Draft saved locally. Run Python to compare.") : warning;
  };
  code.addEventListener("input",rememberCode);
  $(".lab-restore").addEventListener("click",rememberCode);
  function keepInputs(){state.inputs=values();persist()}
  controls.forEach(e=>e.addEventListener("input",keepInputs));
  for(const s of [".lab-reset",".lab-scenario"])$(s).addEventListener("click",keepInputs);
  if(n===12){
   const preset=btn("Load the 25 MW guarantee",()=>{
     $(".lab-reset").click();
     setInputs({relief_MW:25});
   });
   preset.className="case-preset";
   $(".lab-actions").append(preset);
  }
  if(n===7){
   const apply=$(".transfer");
   const live=text("p","","current-decision");
   apply.after(live);
   const load=btn("Load the 21.5 MW case",()=>{
    $(".lab-reset").click();$(".lab-scenario").click();
    chart.scrollIntoView({block:"start"});
   });
   apply.append(load);
   lab.addEventListener("lab-values",({detail:{r}})=>{
    const gap=r.recovery_gap_MWh;
    live.textContent="Your settings · "+(r.shortfall_MWh>1e-7?"The first call falls short. Resolve that before offering a repeat.":gap>1e-7?"Recovery still needs "+Number(gap.toFixed(2))+" MWh at the next call. Hold the repeat offer.":Math.abs(r.recovery_h-values().gap_h)<1e-7?"Recovery ends exactly at the next call. There is no slack. Verify operating margin before committing.":"Recovery fits the gap. Verify workload deadlines and operating reserve before committing.");
   });
  }
 }else{
  switchers.forEach((b,i)=>b.addEventListener("click",()=>{state.choice=i;persist()}));
  if(state.choice===1)switchers[1].click();
 }
 render();
 msg.textContent=local?(state.inputs||state.choice===1?"Last settings restored from this browser.":"Settings and drafts stay in this browser.") : warning;
 // Restore the actual study step without executing the edited script or opening answer keys on a retry.
 if(lab)$(".lab-question").id="lab-check";
 const subs=all(".why-case,.transfer,.lab-assumptions,.lab-code,.lab-question details",activity);
 subs.forEach((el,i)=>{
  el.id="activity-step-"+i;
  if(state.expanded?.includes(i))el.open=true;
  el.addEventListener("toggle",()=>{state.expanded=subs.flatMap((x,j)=>x.open?[j]:[]);persist()});
 });
 const reveal=()=>{
  const hash=location.hash.slice(1);
  const step=subs.find(e=>e.id===hash)||(hash==="lab-check"?$(".lab-question"):null);
  const target=step||(hash==="challenge"?$("#challenge"):null);
  if(target){
   if(step){
    activity.open=true;
    if(activity.classList.contains("needs-forecast")){
     requestAnimationFrame(()=>activity.scrollIntoView({block:"start"}));return;
    }
   }
   if(target.tagName==="DETAILS")target.open=true;requestAnimationFrame(()=>target.scrollIntoView({block:"start"}));
  }
 };
 window.addEventListener("hashchange",reveal);reveal();
 if(lab&&(location.hash.startsWith("#activity-step-")||location.hash==="#lab-check")){
  lab.addEventListener("lab-values",()=>requestAnimationFrame(reveal),{once:true});
 }
 const extra=$(".extra-check"), response=$("#extra-number"), note=$("#extra-note"), result=$(".extra-result");
 function grade(){
  const x=number(response.value),ok=Math.abs(x-Number(extra.dataset.result))<=0.010000001;
  result.dataset.ok=String(ok);
  result.textContent=!Number.isFinite(x)?"Enter a number. Use a decimal point for fractions.":ok?"Correct. Explain what that means for the decision.":"Try again. "+extra.dataset.hint;
 }
 const keepExtra=()=>{
  persist();$(".extra-status").textContent=local?"Saved in this browser.":warning;
 };
 response.value=state.response||"";note.value=state.note||"";
 if(state.graded&&response.value)grade();
 response.oninput=()=>{state.response=response.value;state.graded=false;result.textContent="";keepExtra()};
 note.oninput=()=>{state.note=note.value;keepExtra()};
 extra.onsubmit=e=>{e.preventDefault();state.graded=true;grade();keepExtra()};
 function retryExtra(clearNote){
  if(clearNote&&note.value&&!confirm("Clear this challenge response and your written explanation?"))return;
  response.value="";state.response="";state.graded=false;result.textContent="";$(".extra-key").open=false;
  if(clearNote)note.value=state.note="";
  keepExtra();if(clearNote)response.focus();
 }
 $(".retry-extra").onclick=()=>retryExtra(true);
 $("#retry-unit").onclick=()=>{
  if(!confirm("Clear your prediction, checked answers and challenge number here? Keep notes, completion marks, Python, saved cases and the connection record."))return;
  retryExtra(false);
  for(const el of all(".practice .why-case,.practice .transfer,.practice .lab-question details,.stage-key,details#worked"))el.open=false;
  document.dispatchEvent(new Event("retry-study"));
  activity.open=true;activity.scrollIntoView({block:"start"});
 };


 const project=$("#project");if(!project)return;
 const stage=Number(project.dataset.stage);
 const branch=new URLSearchParams(location.search).get("path");
 const route=paths.find(p=>p[0]===branch);
 const optional=course && route && route[3].some(i=>i===13) && [10,11,12].some(i=>!route[3].includes(i));
 const detour=optional && !route[3].includes(n);
 const navLinks=all("nav a[data-stage]",project);
 const resumeCase=text("div","","case-resume");
 $(".case-ledger").after(resumeCase);
 for(const a of all("a[data-stage]",project)){
  const num=Number(a.dataset.stage)+10;
  if(["full","foundations","reliability","affordability"].includes(branch)&&(!course||route?.[3].includes(num)||optional)){
   const url=new URL(a.href);url.searchParams.set('path',branch);a.href=url.href;
  }
 }
 if(optional){
  const intro=text("div","","case-detour");
  const returnLabel="Return to "+route[1]+" · Lesson 13 →";
  if(detour){
    const back=text("a",returnLabel);
    back.href=navLinks[3].href;
    intro.append(text("strong","Optional case step · "+route[1]),text("p","Keep your place in the path while you work through this case."),back);
    if(stage===2)$(".case-next").textContent=returnLabel;
  }else if(stage===0){
    intro.append(text("strong","Two ways to continue"),text("p","Next lesson takes you straight to the decision in Lesson 13. For the complete case, visit the payment and deferral steps first. You can return to your path at any point."));
    $(".case-next").textContent="Optional case · Continue to payment →";
  }else{
    intro.append(text("strong","Optional case · "+route[1]),text("p","You can draft an offer from the facts below, or complete the earlier calculations first. Your path length stays the same."));
  }
  $(".learn-body",project).prepend(intro);
 }
 let record=read(projectKey);
 const legacy=read(prefix);
 const fields=all("[data-file]",project), original=$("#decision-draft"),revised=$("#revision-draft");
 const status=$("#file-status");
 if(!local)status.textContent=warning;
 const signed=x=>x===true?"Checked":x===false?"Revisit":"Draft";
 const describe={floor:"Future billing floor",security:"Applicant security",meter:"Import limit"};
 const value=k=>String(record[k]||"—");
 function ledgerRows(){
  return [
   ["Capacity",value("open")+" MW at opening · "+value("later")+" MW relief in Year 1",record.open||record.later],
   ["Payment","US$"+value("bill")+" per month · "+(describe[record.payer]||"No provision selected"),record.bill||record.payer],
   ["Deferral","First gap in Year "+value("year")+" · "+value("gap")+" MW uncovered",record.year||record.gap]
  ];
 }
 const reviews=all(".offer-rubric select");
 const validScore=v=>Number.isInteger(v)&&v>=0&&v<=2;
 const scores=()=>Array.from({length:4},(_,i)=>record.scores?.[i]);
 const rated=()=>scores().filter(validScore);
 const legacyReview=()=>!record.scores && [0,1,2,3].every(i=>record.rubric?.[i]===true);
 const scoreSummary=()=>rated().length===4
   ? rated().reduce((a,b)=>a+b,0)+" of 8 points"
   : rated().length+" of 4 criteria scored"+(legacyReview()?" · earlier checklist completed":"");
 const both=()=>Boolean(record.first?.trim() && record.revised?.trim());
 const assessed=()=>both() && (rated().length===4 || legacyReview());
 const draftState=()=>assessed()?"Self-reviewed":both()?"Drafted":record.first?.trim()||record.revised?.trim()?"In progress":"Awaiting drafts";
 function ledger(){
  const root=$(".case-ledger");root.replaceChildren();
  for(const [i,[label,desc,filled]] of ledgerRows().entries()){
   if(!filled)continue;
   const row=text("div","");row.append(text("strong",label+" · "+signed(record["checked"+i])),text("span",desc));root.append(row);
  }
  for(const a of all("nav a[data-stage]",project)){
   const done=a.dataset.stage!=="3" && record["checked"+a.dataset.stage]===true;
   if(a.dataset.stage==="3"){
     let tag=$(".memo-badge",a);
     if(!tag){tag=text("small","","memo-badge");a.append(tag)}
     tag.textContent=record.first?.trim()||record.revised?.trim()?draftState():"";
   }
   a.classList.toggle("checked",!!done);
  }
  resumeCase.replaceChildren();
  const missing=[0,1,2].filter(i=>record["checked"+i]!==true);
  if(stage===3 && missing.length){
    resumeCase.append(text("strong","Calculations to finish"));
    for(const i of missing){
     const link=text("a",(record["checked"+i]===false?"Revisit ":"Open ")+["capacity","payment","deferral"][i]+" →");
     link.href=navLinks[i].href;resumeCase.append(link);
    }
  }
  if(original){
   reviews.forEach((el,i)=>{el.disabled=!both();el.value=both() && validScore(record.scores?.[i])?String(record.scores[i]):""});
   $(".memo-review").textContent=draftState()+" · "+(both()?scoreSummary()+".":"Write both offers to start your self-review.")+(missing.length?" "+missing.length+" numerical step"+(missing.length===1?"":"s")+" outstanding.":" All three calculations checked.");
  }
  document.dispatchEvent(new Event("case-record-changed"));
 }
 function storeCase(change){
  record={...record,...(local?read(projectKey):{}),...change};
  status.textContent=save(projectKey,record)?"Decision record saved on this device.":warning;
  ledger();
 }
 function gradeStage(){
  const failed=fields.filter(e=>e.tagName==="SELECT"?e.value!==e.dataset.target:number(e.value)!==Number(e.dataset.target));
  fields.forEach(e=>e.setAttribute("aria-invalid",String(failed.includes(e))));
  const summary=$(".decision-check [role=status]");summary.dataset.ok=String(!failed.length);
  summary.textContent=failed.length?"Review "+failed.map(e=>e.labels[0].textContent).join(" and ")+". "+$(".decision-check").dataset.hint:"Correct. Carry this finding into the next decision.";
  return !failed.length;
 }
 function hydrate(){
  for(const e of fields)e.value=record[e.dataset.file]||"";
  if(fields.length){
   if(typeof record["checked"+stage]==="boolean")gradeStage();
   else{$(".decision-check [role=status]").textContent="";fields.forEach(e=>e.removeAttribute("aria-invalid"))}
  }
  if(original){
   let prior='';
   try{prior=JSON.parse(localStorage.getItem('dcgi:offer:'+location.pathname)||'{}').text||''}catch{}
   original.value=record.first??legacy.memo??prior;
   if(original.value && !record.first && !legacy.memo)storeCase({first:original.value});revised.value=record.revised||"";
   $("#draft-status").textContent=local?"Both drafts stay in this browser.":warning;
  }
  ledger();
 }
 hydrate();
 if(original&&legacy.memo&&record.first===undefined)storeCase({first:legacy.memo});
 for(const e of fields)e.oninput=()=>{
  $(".decision-check [role=status]").textContent="";
  fields.forEach(f=>f.removeAttribute("aria-invalid"));
  storeCase({rubric:[],scores:[],[e.dataset.file]:e.value,["checked"+stage]:null});
 };
 if(fields.length)$(".decision-check").onsubmit=e=>{e.preventDefault();storeCase({["checked"+stage]:gradeStage()})};
 if(original){
  for(const el of reviews)el.onchange=()=>storeCase({rubric:[],scores:reviews.map(el=>el.value===""?null:Number(el.value))});
  for(const e of [original,revised])e.oninput=()=>{
   storeCase({rubric:[],scores:[],[e===original?"first":"revised"]:e.value});
   $("#draft-status").textContent=local?"Draft saved in this browser.":warning;
  };
 }
 if($("#export-case"))$("#export-case").onclick=()=>{
  const lines=ledgerRows().map(([label,desc,filled],i)=>label+" · "+(filled?signed(record["checked"+i])+" · "+desc:"Unanswered"));
  download("40-MW-decision-record.txt",["Data Center Grid Integration · 40 MW teaching case","105 MW path · 70 MW other demand at opening · 10 MW annual growth","No firm generator credit · up to 25 MW of curtailment from 40 MW","",...lines,"","Decision · "+draftState()+" (self-assessment only)",scoreSummary(),...scoreLines(),"","Original offer · Upgrade at start of Year 4",record.first||"No draft yet","","Revised offer · Upgrade at start of Year 5",record.revised||"No draft yet"].join("\n"));
 };
 $("#retry-case").onclick=()=>{
  if(!confirm("Clear all four steps, reliability findings and both offers for this case on this device? Download your assessment report first if you want to keep a copy."))return;
  document.querySelector("#memo29")?.reset();document.dispatchEvent(new Event("reset-offer"));record={first:"",revised:""};save(projectKey,record);hydrate();$(".stage-key").open=false;
  status.textContent=local?"Case restarted.":warning;
 };
 window.addEventListener("storage",e=>{if(e.key===projectKey){record=read(projectKey);hydrate()}});
 window.addEventListener("pageshow",e=>{if(e.persisted&&local){record=read(projectKey);hydrate()}});
 function scoreLines(){
  const names=reviews.length?reviews.map(el=>el.dataset.criterion):["Capacity over time","Operating evidence","Cost exposure","Delayed reinforcement"];
  return names.map((name,i)=>name+" · "+(validScore(record.scores?.[i])?record.scores[i]+"/2":"Unscored"));
 }
 if(original && window.mountAssessment)window.mountAssessment({read:()=>record,write:storeCase,ledgerRows,draftState,scoreLines,scoreSummary});
})();
