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
  const labAnchor=window.labLookup?.rows.some(row=>row[2]==="course/"+filename+location.hash);
  let preview=course&&thisUnit&&!safeBranch&&
    (new URLSearchParams(location.search).get("preview")==="1"||labAnchor||location.hash==="#experiment");
  function showPreview(){
    if(!preview)return;
    const target=document.getElementById(location.hash.slice(1))||one("#experiment");
    if(target && (target.id==="experiment"||window.labLookup?.rows.some(row=>row[2]==="course/"+filename+"#"+target.id))){
      const note=one("#preview-route")||document.createElement("p");
      note.id="preview-route";
      note.hidden=false;
      const lesson=document.createElement("a"),labs=document.createElement("a");
      lesson.href=filename+"?path=full";
      lesson.textContent="Open Lesson "+thisUnit;
      labs.href="../labs/"; labs.textContent="All labs";
      note.replaceChildren("Lab preview · Your course bookmark stays in place. ",lesson," · ",labs);
      const summary=target.querySelector(":scope > summary");
      if(summary)summary.after(note);else target.prepend(note);
    }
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
  const unmarked=(ids,n)=> {
    const ix=ids.indexOf(n);
    return [...ids.slice(ix),...ids.slice(0,ix)].find(id=>!state.done.includes(id));
  };
  const showState=()=>{
    const completed=state.done.length;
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
      const active=course&&prev?routeFor(state.recent.path,prev.number):null;
      const ids=active?active[3]:entries.filter(e=>e.number).map(e=>e.number);
      const target=prev?(inCase(state.recent.path,prev.number)?prev:unitFor(unmarked(ids,prev.number))):null;
      resume.hidden=!prev;
      if(prev){
        const chosen=prev;
        const same=prev===chosen;
        resume.href=chosen.file+pathFor(chosen,state.recent.path)+(same?safeHash(state.recent.hash):"");
        resume.textContent=(state.done.includes(chosen.number)?"Revisit ":"Resume ")+chosen.label+" →";
        if(!resume.closest(".buttons"))one(".buttons")?.prepend(resume);
      }
      const rn=one("#resume-note");
      rn.textContent=prev?"Last opened · "+prev.title:persistent?"Reading progress stays in this browser.":"Progress lasts only on this page.";
      const pending=unitFor(ids.find(id=>!state.done.includes(id)));
      if(prev&&pending&&prev!==pending){const a=document.createElement('a');a.href=pending.file;a.textContent="First unfinished · "+pending.label;rn.append("  /  ",a)}
      const summary=one("#path-summary");
      if(summary&&active){
        const remaining=ids.filter(n=>!state.done.includes(n));
        summary.replaceChildren();
        summary.append(active[1]+" · "+(ids.length-remaining.length)+" of "+ids.length+" complete. ");
        if(remaining.length)summary.append(" Only lessons you mark complete count here.");
      }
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
        const detour=inCase(path[0],last?.number);const continuing=detour||ids.includes(last?.number);
        const chosen=detour?last:unitFor(unmarked(ids,continuing?last.number:ids[0])||ids[0]);
        card.querySelector("small").textContent=count+" of "+ids.length+" lessons complete";
        card.href=chosen.file+"?path="+path[0]+(continuing&&chosen===last&&(detour||count<ids.length)?safeHash(bookmark.hash):"");
        card.querySelector(".arrow").textContent=detour?"Resume optional case →":count===ids.length?"Review path →":count||continuing?"Continue to Lesson "+chosen.number+" →":"Start path →";
      }
    }
    if(course&&!thisUnit&&filename==="index.html"){
      const full=paths[0],saved=state.bookmarks.full;
      const begin=one('.hero a[href*="path=full"]:not(#resume-study)');
      const last=entries.find(e=>e.file===saved?.file);
      if(begin&&last){
        const target=unitFor(unmarked(full[3],last.number));
        begin.textContent=target?"Continue full course · Lesson "+target.number+" →":"Review full course →";
        begin.href=(target||unitFor(1)).file+"?path=full"+(target===last?safeHash(saved.hash):"");
        if(resume&&!resume.hidden&&(!state.recent?.path||state.recent.path==="full"||resume.href===begin.href))begin.hidden=true;
        else begin.hidden=false;
      }else if(begin){
        begin.hidden=false;begin.href=unitFor(1).file+"?path=full";begin.textContent="Start the full course →";
      }
    }
    if(course&&thisUnit){
      const active=routeFor(safeBranch,thisUnit),ids=active[3],i=ids.indexOf(thisUnit);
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
    if(nav.open)renderList();
  };
  if(one(".toggle-read"))one(".toggle-read").disabled=false;
  const erase=one("#erase-marks");
  erase.onclick=()=>{
    if(!window.confirm("Clear your "+edition+" completion marks and saved reading position in this browser?"))return;
    state={done:[],recent:null,bookmarks:{}};save();dirty=false;showState();
  };
  one(".toggle-read")?.addEventListener("click",()=>{
    if(persistent)load();
    preview=false;
    if(one("#preview-route"))one("#preview-route").hidden=true;
    state.done=state.done.includes(thisUnit)?state.done.filter(n=>n!==thisUnit):[...state.done,thisUnit];
    if(dirty)rememberSection();else remember(state.recent?.file===here.file?state.recent.hash:location.hash);save();showState();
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
    if(safeBranch)params.set("path",safeBranch);
    more.href=(course?"../":"")+"search.html"+(safeBranch?"?"+params:"")+(q.length?"#"+new URLSearchParams({q:search.value.trim()}):"");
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
      const dest=e.file+pathFor(e,key.startsWith("path:")?key.slice(5):safeBranch);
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
