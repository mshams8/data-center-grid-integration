"use strict";
(() => {
  const {entries,course,version,refs,paths}=window.DCGI;
  const one=sel=>document.querySelector(sel);
  const all=sel=>Array.from(document.querySelectorAll(sel));
  const filename=location.pathname.split("/").pop() || "index.html";
  const here=entries.find(e=>e.file===filename);
  const noun=course?"lesson":"chapter";
  const edition=course?"course":"book";
  const branch=new URLSearchParams(location.search).get("path");
  const recognized=["full","foundations","reliability","affordability"];
  const safeBranch=recognized.includes(branch)?branch:"";
  const inCase=(p,n)=>course&&[10,11,12].includes(n)&&["foundations","reliability"].includes(p)&&paths.some(r=>r[0]===p&&!r[3].includes(n));
  const pathFor=(e,p)=>p && recognized.includes(p) && (!course || inCase(p,e.number) || paths.some(a=>a[0]===p && a[3].includes(e.number)))?"?path="+p:"";
  const storeKey="dcgi:"+edition+":"+new URL("./",location.href).pathname;
  const storeMessage=one("#storage-note");
  let persistent=true, state={done:[],recent:null,bookmarks:{}};
  const safeHash=s=>typeof s==="string" && /^#[a-zA-Z0-9_.-]+$/.test(s)?s:"";
  function load(){
    try{
      const raw=JSON.parse(localStorage.getItem(storeKey)||"{}");
      state.done=Array.isArray(raw?.done)?entries.filter(x=>x.number&&raw.done.includes(x.number)).map(x=>x.number):[];
      state.bookmarks=raw?.bookmarks&&typeof raw.bookmarks==="object"?raw.bookmarks:{};
      state.recent=entries.some(e=>e.file===raw?.recent?.file)?raw.recent:null;
    }catch{ persistent=false; }
  }
  function save(){
    if(persistent)try{localStorage.setItem(storeKey,JSON.stringify(state))}catch{persistent=false}
  }
  load();
  const thisUnit=here?.number;
  // An experiment preview is independent of every saved learning path.
  const previewEntry=()=>document.getElementById(location.hash.slice(1));
  const labPanel=()=>previewEntry()?.closest("details#experiment,details.sys-lab");
  const sampler=new URLSearchParams(location.search).get("preview")==="1";
  let preview=course&&thisUnit&&!safeBranch&&(sampler||!!labPanel());
  function showPreview(){
    if(!preview)return;
    const panel=labPanel();
    const note=one("#preview-route")||document.createElement("p");
    note.id="preview-route";note.hidden=false;
    const lesson=document.createElement("a"),back=document.createElement("a");
    const saved=paths.find(p=>p[0]===state.recent?.path);
    const route=saved?.[3].includes(thisUnit)?saved[0]:"full";
    lesson.href=filename+"?path="+route;
    lesson.textContent="Open lesson "+thisUnit+" in "+(route==="full"?"full course":saved[1]);
    back.href=panel?"../labs/":"index.html";
    back.textContent=panel?"All labs":"Course home";
    note.replaceChildren((panel?"Lab":"Lesson")+" preview · Your course bookmark stays in place. ",lesson," · ",back);
    const summary=panel?.querySelector(":scope > summary");
    if(summary)summary.after(note);else one("main").prepend(note);
  }
  showPreview();
  if(preview)window.addEventListener("hashchange",showPreview);
  function remember(hash){
    if(preview)return;
    if(!thisUnit)return;
    state.recent={file:here.file,hash:safeHash(hash),path:safeBranch};
    if(course)state.bookmarks[safeBranch||"full"]=state.recent;
    save();
  }
  const candidates=()=>all("#cedar-start,#cedar-check,article details#practice,article details#challenge,article .practice details[open][id],article .lab-question[id],article #memo,article h2[id],article section[id],article figure[id],article details#experiment,article #power-path,article .anchor[id^=Figure_],article .quiz[id]");
  let dirty=false;
  function rememberSection(){
    if(!dirty || !thisUnit)return;
    dirty=false;
    // Keep a section heading when it is aligned below the sticky navigation.
    const top=(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0)+12;
    const focused=document.activeElement?.closest(".lab-code,.lab-question,#challenge,#memo,#project,.quiz");
    if(focused?.id&&document.activeElement.matches("input,textarea,select")&&document.activeElement.getBoundingClientRect().bottom>0&&document.activeElement.getBoundingClientRect().top<innerHeight){remember("#"+focused.id);return}
    const cedar=one("#cedar-check")||one("#cedar-start");
    if(cedar){
      const r=cedar.getBoundingClientRect();
      if(r.top<innerHeight*.60 && r.bottom>top+36){remember("#"+cedar.id);return}
    }
    const anchor=candidates().filter(el=>el.getBoundingClientRect().top<=top+(parseFloat(getComputedStyle(el).scrollMarginTop)||0) && el.getClientRects().length).at(-1);
    remember(anchor?"#"+anchor.id:"");
  }
  if(thisUnit){
    const checkpoint=one("#cedar-check");
    if(checkpoint)for(const [i,box] of [...checkpoint.querySelectorAll("details")].entries()){
      const k=storeKey+":cedar:"+filename+":"+i;
      try{box.open=localStorage.getItem(k)==="open"}catch{}
      box.addEventListener("toggle",()=>{try{if(box.open)localStorage.setItem(k,"open");else localStorage.removeItem(k)}catch{};remember("#cedar-check")});
    }
    remember(location.hash);
    document.addEventListener("input",e=>{
      const block=e.target.closest(".lab-code,.lab-question,#challenge,#memo,#project,.quiz,.practice");
      if(block?.id)remember("#"+block.id);
    });
    let timer;
    window.addEventListener("scroll",()=>{dirty=true;clearTimeout(timer);timer=setTimeout(rememberSection,220)},{passive:true});
    window.addEventListener("pagehide",rememberSection);
    window.addEventListener("hashchange",()=>remember(location.hash));
    document.addEventListener("visibilitychange",()=>{if(document.hidden)rememberSection()});
  }
  const filter=one("#study-filter"), search=one("#find-topic"),list=one("#browse-list");
  const nav=one("#study-nav");
  const unitFor=n=>entries.find(e=>e.number===n);
  const routeFor=(branch,n)=>paths.find(p=>p[0]===branch&&(p[3].includes(n)||inCase(branch,n)))||paths[0];
  const unmarked=ids=>ids.find(id=>!state.done.includes(id));
  const showState=()=>{
    const completed=state.done.length;
    const record=document.querySelector('#record');
    if(record)record.hidden=completed!==13;
    for(const count of all("[data-progress]"))count.textContent=completed+" of 13 "+noun+"s complete";
    for(const p of all(".study-home progress"))p.value=completed;
    const mark=one(".toggle-read");
    if(mark){
      const done=state.done.includes(thisUnit);
      mark.setAttribute("aria-pressed",String(done));
      mark.textContent=done?"✓ Completed · Undo":"Mark "+noun+" complete";
    }
    const resume=one("#resume-study");
    storeMessage.textContent=persistent?"Each path remembers its place. The linked book and course share the 40 MW record in the same browser on this site. Each keeps its own activity answers. Clearing progress keeps your answers and drafts.":"Storage is unavailable. Marks last only on this page.";
    if(resume){
      const prev=entries.find(e=>e.file===state.recent?.file);
      const active=paths.find(p=>p[0]===(safeBranch||state.recent?.path))||paths[0];
      const [key,label,,ids]=active;
      const next=one("#unfinished"), bookmark=state.bookmarks[key];
      const last=entries.find(e=>e.file===bookmark?.file && ids.includes(e.number));
      const pending=last&&!state.done.includes(last.number)?last:null;
      const target=pending||unitFor(unmarked(ids));
      const count=ids.filter(n=>state.done.includes(n)).length;
      const mainCount=one(".study-home [data-progress]"),bar=one(".study-home progress");
      if(mainCount)mainCount.textContent=label+" · "+count+" of "+ids.length+" lessons complete";
      if(bar){bar.max=ids.length;bar.value=count;bar.setAttribute("aria-label",label+" lessons complete")}
      next.hidden=false;
      next.href=(target||unitFor(ids[0])).file+"?path="+key+(pending?safeHash(bookmark.hash):"");
      next.textContent=!target?"Review "+label+" →":(prev||completed?"Continue":"Start")+" · Lesson "+target.number+" →";
      resume.hidden=!prev||prev===target;
      if(prev){
        resume.href=prev.file+pathFor(prev,state.recent.path)+safeHash(state.recent.hash);
        resume.textContent="Revisit lesson "+prev.number;
      }
      const earliest=unitFor(unmarked(ids));const skippedNote=target&&earliest&&ids.indexOf(earliest.number)<ids.indexOf(target.number)?" · Earlier unfinished: Lesson "+earliest.number:"";one("#resume-note").textContent=(!persistent?"Temporary progress. ":"")+(target?"Step "+(ids.indexOf(target.number)+1)+" · "+target.title+skippedNote:"Path complete");
      for(const a of all(".ms-search"))a.href="../search.html?path="+key;
    }
    for(const linked of all(".toc a, .syllabus a, .rail a")){
      const item=entries.find(e=>e.file===linked.getAttribute("href"));
      if(item?.number){
        const done=state.done.includes(item.number);
        linked.classList.toggle("read-done",done);
        if(done)linked.setAttribute("aria-label",item.label+" · "+item.title+" · complete");
        else linked.removeAttribute("aria-label");
      }
    }
    for(const card of all(".path-card")){
      const path=paths.find(p=>p[0]===new URL(card.href).searchParams.get("path"));
      if(path){
        const ids=path[3],count=ids.filter(n=>state.done.includes(n)).length;
        const bookmark=state.bookmarks[path[0]]||(state.recent?.path===path[0]?state.recent:null);
        const last=entries.find(e=>e.file===bookmark?.file);
        const chosen=last&&ids.includes(last.number)&&!state.done.includes(last.number)?last:unitFor(unmarked(ids)||ids[0]);
        card.querySelector("small").textContent=(count===ids.length?"✓ ":"")+count+" of "+ids.length+" complete";
        card.href=chosen.file+"?path="+path[0]+(chosen===last&&count<ids.length?safeHash(bookmark.hash):"");
        card.querySelector(".arrow").textContent=count===ids.length?"Review path →":(count||chosen===last?"Continue":"Start")+" at lesson "+chosen.number+" →";
      }
    }
    if(course&&thisUnit){
      const active=routeFor(safeBranch,thisUnit),ids=active[3],i=ids.indexOf(thisUnit);
      const back=unitFor(ids[i-1]);
      one("#prev").textContent=back?"← Lesson "+back.number+" · "+back.title:"← Course overview";
      const dest=unitFor(ids[i+1]);
      const next=one("#next");
      if(inCase(safeBranch,thisUnit)){
        const target=unitFor(13).file+"?path="+safeBranch+"#project";
        const back=unitFor(safeBranch==="foundations"?10:13).file+"?path="+safeBranch+"#project";
        const label="Return to "+active[1]+" · Lesson 13 →";
        next.href=target;next.textContent=label;one("#prev").href=back;
        one("#prev").textContent=safeBranch==="foundations"?"← Back to capacity":"← Back to the decision";
        one("#route-info").textContent=active[1]+" · Optional case step "+(thisUnit-9)+" of 4";
        const where=one(".path-line");
        let exit=one("#leave-case");
        if(!exit){exit=document.createElement("a");exit.id="leave-case";where.after(exit)}
        exit.href=target;exit.textContent=label;
      }else if(dest)next.textContent="Next lesson · "+dest.number+" · "+dest.title+" →";
      else next.textContent=ids.every(id=>state.done.includes(id))?"Review completed path →":"Check path progress →";
    }
    for(const link of all('.syllabus .read-done'))link.setAttribute("aria-label",link.innerText+" · complete");
    if(nav.open)renderList();
  };
  if(one(".toggle-read"))one(".toggle-read").disabled=false;
  let checkedBoth = false;
  // Only a learner submission can complete a lesson. Replaying stored quiz
  // answers must never undo an explicit completion reset.
  for(const quiz of all('form.quiz'))quiz.addEventListener('submit',event=>{
    if(!event.isTrusted||!thisUnit)return;
    if(persistent)load();
    if(!state.done.includes(thisUnit)&&all('form.quiz .feedback[data-ok="true"]').filter(e=>e.textContent).length===2){
      checkedBoth = true;
      try { one('.toggle-read').click(); } finally { checkedBoth = false; }
      const status=one('#check-complete');
      if(status)status.textContent='Both checks passed. Lesson marked complete. You can undo this at the end of the lesson.';
    }
  });
  const erase=one("#erase-marks");
  erase.onclick=()=>{
    if(!window.confirm("Clear your "+edition+" completion marks and saved reading position in this browser?"))return;
    state={done:[],recent:null,bookmarks:{}};save();dirty=false;showState();
  };
  one(".toggle-read")?.addEventListener("click",event=>{
    if(persistent)load();
    preview=false;
    if(one("#preview-route"))one("#preview-route").hidden=true;
    state.done=state.done.includes(thisUnit)?state.done.filter(n=>n!==thisUnit):[...state.done,thisUnit];
    if(dirty)rememberSection();else remember(state.recent?.file===here.file?state.recent.hash:location.hash);save();showState();
    if (course && thisUnit && state.done.includes(thisUnit) && (event.isTrusted || checkedBoth)) {
      const lessons = entries.filter(e=>e.number);
      const fullCourse = persistent && lessons.length === 13 && lessons.every(e=>state.done.includes(e.number));
      const pathIds = paths.find(p=>p[0]===safeBranch)?.[3];
      const pathDone = persistent && pathIds?.includes(thisUnit) && pathIds.every(n=>state.done.includes(n));
      document.dispatchEvent(new CustomEvent('dcgi:completed',{detail:{fullCourse,pathDone}}));
    }
  });
  window.addEventListener("storage",ev=>{if(ev.key===storeKey){load();showState()}});
  window.addEventListener("pageshow",ev=>{
    if(ev.persisted && persistent){load();if(thisUnit)remember(location.hash);showState()}
  });
  function renderList(){
    const normalize=t=>t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    const q=normalize(search.value.trim()).split(/\s+/).filter(Boolean);
    const named=search.value.trim().match(/^(chapter|lesson)\s*#?\s*0*(\d+)$/i);
    const hits=new Map();
    if(q.length&&!named)for(const [url,label,title,txt] of window.bookPassages||[]){
      const low=normalize(txt);
      const at=window.passageMatch(search.value,low);if(at<0)continue;
      const name=url.split("#")[0];
      if(!hits.has(name)){
        const offset=Math.max(0,at-35);
        hits.set(name,{hash:url.includes("#")?"#"+url.split("#")[1]:"",text:(offset?"…":"")+txt.slice(offset,offset+138)+(txt.length>offset+138?"…":"")});
      }
    }
    const more=one("#passage-link");
    more.hidden=false;
    const params=new URLSearchParams();
    const context=safeBranch||state.recent?.path;if(recognized.includes(context))params.set("path",context);
    more.href=(course?"../":"")+"search.html"+(params.has("path")?"?"+params:"")+(q.length?"#"+new URLSearchParams({q:search.value.trim()}):"");
    more.textContent="Search the book, course, questions and lab guides →";
    const key=filter.value;
    list.replaceChildren();
    let matches=0,last="";
    if(q.length && ['all','lab',''].includes(key))for(const [n,title,url] of (window.findExperiments?.(search.value)||[])){
      const row=document.createElement('div'),a=document.createElement('a');row.className="browse-item";
      a.href=(course?'../':'')+url;a.textContent='Experiment '+String(n).padStart(2,'0')+' · '+title;
      row.append(a);list.append(row);matches++;
    }
    for(const e of entries){
      if(window.labLookup?.parse(search.value).number!=null)continue;
      const done=state.done.includes(e.number);
      const hay=[e.label,e.title,e.group,e.keywords,e.lab||""].join(" ").toLowerCase();
      const hit=hits.get(e.file);
      if(named ? (named[1].toLowerCase()!==noun||Number(named[2])!==e.number) : (!hit&&window.passageMatch(search.value,hay)<0))continue;
      if(key==="done"&&!done || key==="open"&&(!e.number||done)||key==="lab"&&!e.lab)continue;
      if(key.startsWith("group:") && e.group!==key.slice(6))continue;
      if(key.startsWith("path:")&&!paths.find(p=>p[0]===key.slice(5))[3].includes(e.number))continue;
      if(last!==e.group){
        const title=document.createElement("h3");title.textContent=e.group;
        list.append(title);last=e.group;
      }
      const row=document.createElement("div");
      row.className="browse-item";
      const a=document.createElement("a");
      const activePath=key.startsWith("path:")?key.slice(5):safeBranch||state.recent?.path;
      const dest=e.file+(pathFor(e,activePath)||(activePath&&activePath!=="full"?"?preview=1":""));
      a.href=dest+(hit?.hash||"");
      if(e===here)a.setAttribute("aria-current","page");
      const label=document.createElement("span");
      label.textContent=e.label+(done?" ✓":"");
      if(done)a.setAttribute("aria-label",e.label+" "+e.title+", completed");
      a.append(label,document.createTextNode(e.title));row.append(a);
      if(hit){
        const excerpt=document.createElement("span");excerpt.className="hit-excerpt";excerpt.textContent=hit.text;a.append(excerpt);
      }
      if(e.lab){
        const lab=document.createElement("a");lab.href=dest+"#experiment";
        lab.textContent="Experiment ↗";lab.setAttribute("aria-label","Experiment — "+e.lab);
        row.append(lab);
      }
      list.append(row);matches++;
    }
    one("#study-count").textContent=matches?matches+" "+(matches===1?"match":"matches")+" · "+state.done.length+" of 13 complete":"No matches. Try a different topic or filter.";
  }
  for(const group of new Set(entries.map(e=>e.group)))filter.add(new Option(group,"group:"+group));
  for(const [id,name] of paths.slice(1))filter.add(new Option(name,"path:"+id));
  search.oninput=filter.onchange=renderList;
  const scope=one("#cite-scope");
  scope.add(new Option("Whole "+edition+" · Edition "+version,"all"));
  for(const e of entries)scope.add(new Option(e.label+" · "+e.title,e.file));
  if(here)scope.value=here.file;
  let format="ieee";
  function cite(){
    const entry=refs[scope.value];
    one("#citation-value").textContent=entry[format];
    for(const b of all("[data-format]"))b.setAttribute("aria-pressed",String(b.dataset.format===format));
    const download=one("#get-json");
    if(download.href.startsWith("blob:"))URL.revokeObjectURL(download.href);
    for(const ext of ["bib","ris","json"])one("#get-"+ext).href="assets/citations/"+entry.key+"."+ext;
    download.download=entry.key+".json";
    if(location.protocol==="file:")download.href=URL.createObjectURL(new Blob([entry.localCSL],{type:"application/json"}));
    one("#cite-status").textContent="";
  }
  scope.onchange=cite;
  for(const b of all("[data-format]"))b.onclick=()=>{format=b.dataset.format;cite()};
  one("#copy-reference").onclick=async()=>{
    const box=one("#citation-value");
    try{
      await navigator.clipboard.writeText(box.textContent);
      one("#cite-status").textContent="Citation copied.";
    }catch{
      const range=document.createRange();range.selectNodeContents(box);
      const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
      one("#cite-status").textContent="Citation selected. Use your browser’s Copy command.";
    }
  };
  for(const btn of all("[data-open]"))btn.onclick=()=>{
    const dlg=document.getElementById(btn.dataset.open);
    if(dlg===nav){
      renderList();
      const tag=document.querySelector("script[data-passages]");
      if(tag && !window.bookPassages && !tag.dataset.loading){
        tag.dataset.loading="1";
        const index=document.createElement("script");
        index.src=tag.dataset.passages;
        index.onload=()=>{if(nav.open)renderList()};
        index.onerror=()=>{delete tag.dataset.loading};
        document.head.append(index);
      }
    }else cite();
    dlg.showModal();
    dlg.scrollTop=0;
    (dlg===nav?search:scope).focus({preventScroll:true});
  };
  for(const btn of all("[data-close]"))btn.onclick=()=>btn.closest("dialog").close();
  nav.addEventListener("click",e=>{if(e.target.closest("a"))nav.close()});
  showState();
  if(location.hash==="#cite")one('[data-open="study-cite"]')?.click();
})();
