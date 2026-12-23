// Local indexes only. Keep searches out of page requests and referrers.
(() => {
  const el=id=>document.getElementById(id);
  const input=el("query"), results=el("results"), more=el("load-more");
  const {parse,norm,match,rows}=window.labLookup;
  const scopes={all:"All",question:"Questions",guide:"Worked guides",lab:"Run labs",book:"Book",course:"Lessons"};
  const buttons=new Map();
  const branch=new URLSearchParams(location.search).get("path");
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
      const seen=new Set();
      for(const row of passages){
        const {plain,title,passage,type}=row;
        let first=window.passageMatch(raw,passage);
        if(first<0){
          if(!query.words.every(w=>plain.includes(w)))continue;
          first=plain.indexOf(query.words[0]);
        }
        const key=type+"|"+row.url+"|"+plain;
        if(seen.has(key))continue;
        seen.add(key);
        hits.push({...row,first,score:(plain.includes(phrase)?30:10)+(norm(title).includes(phrase)?12:0)});
      }
    }
    return hits.sort((a,b)=>b.score-a.score);
  }
  function render(append){
    const startIndex=shown;
    for (const hit of filtered.slice(shown,shown+20)){
      const li=document.createElement("li"),a=node("a",hit.title);
      a.href=hit.url;
      if((hit.type==="book"||hit.type==="course")&&["foundations","full","reliability","affordability"].includes(branch)){
        const target=new URL(a.href);target.searchParams.set("path",branch);a.href=target.href;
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
    const raw=input.value.trim(), hits=collect(raw);
    if(save){
      const hash=new URLSearchParams();
      if(raw)hash.set("q",raw);
      if(scope!=="all")hash.set("scope",scope);
      const url=new URL(location.href);url.searchParams.delete("q");url.hash=hash.toString();
      try{history.replaceState(null,"",url)}catch{}
    }
    for(const [key,button] of buttons){
      const count=key==="all"?hits.length:hits.filter(x=>x.type===key).length;
      button.textContent=scopes[key]+(raw?" ("+count+")":"");
      button.setAttribute("aria-pressed",String(key===scope));
    }
    filtered=scope==="all"?hits:hits.filter(x=>x.type===scope);
    shown=0;results.replaceChildren();
    el("suggestions").hidden=!!raw&&!!filtered.length;
    el("count").textContent=!raw?"":filtered.length?filtered.length+(filtered.length===1?" result":" results"):
      hits.length?"No matches in this category. Choose All to see other results.":"No matches. Try a shorter term or a lab number from 1 to 40.";
    render(false);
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
  restore();
})();
