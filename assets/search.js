// Local indexes only. Keep searches out of page requests and referrers.
(() => {
  const el=id=>document.getElementById(id);
  const input=el("query"), results=el("results"), more=el("load-more");
  const {parse,norm,match,rows}=window.labLookup;
  const scopes={all:"All",question:"Questions",guide:"Worked guides",lab:"Run labs",book:"Book",course:"Lessons",resource:"Resources",publication:"Publications"};
  const buttons=new Map();
  const {lessons,paths}=window.studyDirectory;
  const requested=new URLSearchParams(location.search).get("path");
  let recent;
  try{recent=JSON.parse(localStorage.getItem("dcgi:course:"+new URL("course/",location.href).pathname)||"{}").recent}catch{}
  const active=paths.find(row=>row[0]===(requested||recent?.path));
  if(active&&active[0]!=="full"){
    const back=node("a","Return to "+active[1]);
    const lesson=lessons.find(row=>row.file===recent?.file&&active[3].includes(row.number));
    back.href=lesson?"course/"+lesson.file+"?path="+active[0]:"course/index.html?path="+active[0]+"#paths";
    back.className="search-return";
    el("search-form").before(back);
  }
  const vocabulary=["Monthly challenge","Engineering tools","Research hub","Decision template","N+1","2N","AI","AFL","BESS","CLO-003-1","EMT","GFM","SVC","STATCOM","PCC","PERC1","PERC2","PSU","PUE","SCR","SSCI","SSTI","UIF","UPS","300 MW capstone","voltage dip","ride-through","load recovery","shaft torque","how to cite"];
  const suggest=el("topic-suggestions");
  function complete(){
    const prefix=input.value.trim().toLowerCase();
    suggest.replaceChildren();
    if(!prefix)return;
    for(const term of vocabulary.filter(t=>t.toLowerCase().startsWith(prefix)&&t.toLowerCase()!==prefix).slice(0,5)){
      const button=node("button",term);
      button.type="button";button.onclick=()=>{input.value=term;input.focus();search(true)};
      suggest.append(button);
    }
  }
  input.addEventListener("keydown",e=>{if(e.key==="Escape"&&suggest.children.length){e.preventDefault();suggest.replaceChildren()}});

  const localResources=[
    ['Assessment','Harbor connection case','course/harbor/index.html','Decide whether a 180 MW connection can proceed.','harbor campus assessment'],
    ['Replay','What has recovered at 100 MW?','replay.html','Track IT, cooling and battery charging after a disturbance.','recovery replay'],
    ['Replay','What does the meter miss?','replay.html#meter','Compare interval readings with the actual recovery trace.','metering settlement interval'],
    ['Study','Which model captures a campus voltage dip?','research/model-comparison/index.html','Compare the models against the same disturbance.','model comparison numerical benchmark'],
    ['Workshop','SSTI assessment in PSCAD','ssti/index.html','Screen for torsional interaction, then examine simulated shaft torque and UPS controls.','subsynchronous torsional interaction generator oscillation UIF AFL'],
    ['Workshop','SSTI mitigation studies','ssti/mitigation.html','Compare UPS tuning, workload timing and active support in Labs 46–48.','PSCAD shaft torque'],
    ['Reference','International requirements tracker','requirements/compare/','Compare jurisdictions and open the public sources.','rules standards grid codes'],
    ['Reference','Engineering questions','questions/','Browse answers with calculations and experiments.','questions answers'],
    ['Reference','Teaching resources','teach/','Find material for a class or assignment.','instructors teaching'],
    ['Reference','Interactive experiments','labs/','Choose a problem and change the inputs.','labs laboratory simulations']
  ];
  let resources=localResources;
  const resourceNorm = s => norm(s.replace(/^https?:\/\/(?:dx\.)?doi\.org\//i,'').replace(/pss[®/ -]*e\b/gi,'PSSE')).replace(/\bchallenges\b/g,'challenge').replace(/\bcentres?\b/g,'center').replace(/\bpublications?\b/g,'publication');
  const passages=[];
  for(const [type,data] of [["book",window.bookPassages],["course",window.lessonPassages]]){
    for(const [url,label,title,passage] of data||[]){
      if(passage.trim()&&!url.includes("bench.html?lab="))passages.push({type,url:(type==="course"?"course/":"")+url,label,title,passage,plain:norm(passage)});
    }
  }
  let scope="all", shown=0, filtered=[];
  function node(tag,text){
    const element=document.createElement(tag);element.textContent=text;return element;
  }
  for(const [key,label] of Object.entries(scopes)){
    const button=node("button",label);button.type="button";button.dataset.scope=key;
    button.onclick=()=>{scope=key;search(true)};
    el("scopes").append(button);buttons.set(key,button);
  }
  function collect(raw){
    const hits=[],query=parse(raw),phrase=norm(raw);
    if(!phrase)return hits;
    if(/^(how (do i|to) )?(cite|citation|citations|doi|bibtex)( (the |this )?(book|course))?$/.test(phrase)){
      return [{type:"book",label:"Book 2.13",title:"Cite the book or a chapter",passage:"Choose a citation format and copy it from the citation tool.",url:"index.html#cite",score:100},
        {type:"course",label:"Course 2.16",title:"Cite the course or a lesson",passage:"Cite the course, an individual lesson or its archived edition.",url:"course/index.html#cite",score:100}];
    }
    const named=phrase.match(/^(chapter|lesson)\s*0*(\d+)$/);
    if(named){
      const book=named[1]==="chapter",entry=(book?window.DCGI.entries:lessons).find(e=>e.number===Number(named[2]));
      if(entry)hits.push({type:book?"book":"course",url:(book?"":"course/")+entry.file,label:entry.label,title:entry.title,passage:entry.group,score:100});
      return hits;
    }
    const id=n=>String(n).padStart(2,"0");
    for(const [n,title,url,passage,terms] of window.guideIndex||[]){
      const type=url.startsWith("questions/")?"question":"guide";
      if(!match(query,n,[title,passage,terms].join(" ")))continue;
      const label=(type==="question"?"Question":"Worked guide")+" · Lab "+id(n);
      const score=norm(title)===phrase?100:norm(title).includes(phrase)?75:match(query,n)?55:28;
      hits.push({type,url,label,title,passage,score,first:0});
    }
    for(const [n,title,url] of rows){
      if(!match(query,n))continue;
      hits.push({type:"lab",url,label:"Run Lab "+id(n),title,passage:"Change the inputs and compare the results in the interactive experiment.",score:query.number!==null?90:60,first:0});
    }
    if(query.number===null && query.words.length){
      const text=resourceNorm(raw);
      if (text) for (const [label,title,url,passage,tags] of resources) {
        const heading=resourceNorm(title);
        const index=resourceNorm([label,title,passage,tags].join(' '));
        if(!text.split(' ').every(word=>index.includes(word)))continue;
        const score=label==='Workshop' && heading.startsWith(text+' ') ? 105 :
          heading===text ? 115 : resourceNorm(label)===text ? 110 :
          heading.includes(text) ? 82 : resourceNorm(tags).includes(text) ? 72 : 22;
        hits.push({type:label==='Publication'?'publication':'resource',url,label,title,passage,score,first:0});
      }
      const seen=new Map();
      for(const row of passages){
        const {plain,title,passage}=row;
        const at=window.passageMatch(raw,passage);
        const named=norm(title)===phrase;
        if(at<0&&!named)continue;
        const dest=new URL(row.url,location.href);
        const score=(named?90:0)+(plain.includes(phrase)?30:10)+(norm(title).includes(phrase)?12:0);
        const key=dest.pathname+dest.search+dest.hash;
        if(!seen.has(key)||seen.get(key).score<score){
          const type=dest.pathname.includes("/course/")?"course":"book";
          seen.set(key,{...row,type,first:Math.max(0,at),score});
        }
      }
      hits.push(...seen.values());
    }
    return hits.sort((a,b)=>b.score-a.score);
  }
  function render(append){
    const startIndex=shown;
    for (const hit of filtered.slice(shown,shown+20)){
      const li=document.createElement("li"),a=node("a",hit.title);
      a.href=hit.url;
      if(active&&(hit.type==="book"||hit.type==="course")){
        const dest=new URL(a.href);
        const lesson=lessons.find(l=>dest.pathname.endsWith("/course/"+l.file));
        if(lesson&&!active[3].includes(lesson.number)){
          dest.searchParams.set("preview","1");
        }else if(lesson||hit.type==="book"||dest.pathname.endsWith("/course/index.html")){
          dest.searchParams.set("path",active[0]);
        }
        a.href=dest.href;
      }
      const start=Math.max(0,hit.first-50),end=Math.min(hit.passage.length,start+220);
      const snippet=(start?"…":"")+hit.passage.slice(start,end)+(end<hit.passage.length?"…":"");
      li.dataset.type=hit.type;
      li.append(node("strong",hit.label),a,node("p",snippet));
      results.append(li);shown++;
    }
    more.hidden=shown>=filtered.length;
    if(append)results.children[startIndex]?.querySelector("a").focus();
  }
  function search(save){
    complete();
    const raw=input.value.trim(), hits=collect(raw);
    const existing=new Set(hits.filter(h=>h.type!=='resource').map(h=>new URL(h.url,location.href).href));
    const combined=hits.filter(h=>h.type!=='resource'||!existing.has(new URL(h.url,location.href).href));
    if(save){
      const hash=new URLSearchParams();
      if(raw)hash.set("q",raw);
      if(scope!=="all")hash.set("scope",scope);
      const url=new URL(location.href);url.searchParams.delete("q");url.hash=hash.toString();
      try{history.replaceState(null,"",url)}catch{}
    }
    for(const [key,button] of buttons){
      const count=key==="all"?combined.length:hits.filter(x=>x.type===key).length;
      button.textContent=scopes[key]+(raw?" ("+count+")":"");
      button.setAttribute("aria-pressed",String(key===scope));
    }
    filtered=scope==="all"?combined:hits.filter(x=>x.type===scope);
    shown=0;results.replaceChildren();
    el("suggestions").hidden=!!raw&&!!filtered.length;
    el("count").textContent=!raw?"":filtered.length?filtered.length+(filtered.length===1?" result":" results"):
      hits.length?"No matches in this category. Choose All to see other results.":"No matches. Try a shorter term or a lab number from 1 to "+rows.length+".";
    render(false);
    if(raw)document.dispatchEvent(new Event('dcgi:search'));
  }
  function restore(){
    const params=new URLSearchParams(location.hash.slice(1));
    input.value=params.get("q")??new URLSearchParams(location.search).get("q")??"";
    scope=buttons.has(params.get("scope"))?params.get("scope"):"all";
    search(false);
  }
  more.onclick=()=>render(true);
  input.addEventListener("input",()=>search(true));
  el("search-form").onsubmit=e=>{e.preventDefault();search(true)};
  window.addEventListener("hashchange",restore);
  buttons.get('publication').hidden=true;
  restore();
  // Read only the public catalogue. Search terms and learner state stay local.
  if (location.protocol==='file:')el('catalogue-note').hidden=false;
  else {
    fetch('/assets/resource-index.json',{credentials:'omit',referrerPolicy:'no-referrer'})
      .then(r=>r.ok?r.json():[])
      .then(data=>{
        if(!Array.isArray(data) || !data.length)return;
        resources=localResources.concat(data.filter(row=>Array.isArray(row)&&row.length===5&&row.every(x=>typeof x==='string')&&/^\/[a-z]/.test(row[2])));
        buttons.get('publication').hidden=!resources.some(r=>r[0]==='Publication');
        if(input.value.trim())search(false);
      }).catch(()=>{}).finally(()=>{
        if(resources.length===localResources.length) el('catalogue-note').hidden=false;
      });
  }
})();
