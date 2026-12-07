"use strict";
const form = document.querySelector("#search-form");
const query = document.querySelector("#query");
const counter = document.querySelector("#count");
const results = document.querySelector("#results");
function normalize(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
}
function search() {
  const phrase = normalize(query.value.trim());
  const words = phrase.split(/\s+/).filter(Boolean);
  results.replaceChildren();
  if (!words.length) { counter.textContent=""; return; }
  const hits=[];
  for (const [url,label,title,passage] of window.bookPassages) {
    const content=normalize(passage);
    const first=window.passageMatch(phrase,content);
    if(first<0)continue;
    const score=(content===phrase?5:0)+(content.includes(phrase)?2:0)+(normalize(title).includes(phrase)?1:0);
    hits.push({url,label,title,passage,first,score});
  }
  hits.sort((a,b)=>b.score-a.score);
  counter.textContent=hits.length===0?"No matching passages. Try a shorter term.":hits.length+" matching passage"+(hits.length===1?"":"s")+(hits.length>60?" · Showing the first 60.":".");
  for (const hit of hits.slice(0,60)) {
    const li=document.createElement("li"), a=document.createElement("a"), p=document.createElement("p");
    a.href=hit.url;
    const route=new URLSearchParams(location.search).get("path");
    if(["foundations","full","reliability","affordability"].includes(route)){
      const target=new URL(a.href);target.searchParams.set("path",route);a.href=target.href;
    } a.textContent=hit.label+" · "+hit.title;
    const start=Math.max(0,hit.first-55),end=Math.min(hit.passage.length,start+225);
    p.textContent=(start?"…":"")+hit.passage.slice(start,end)+(end<hit.passage.length?"…":"");
    li.append(a,p); results.append(li);
  }
}
query.value=new URLSearchParams(location.search).get("q")||"";
form.addEventListener("submit",e=>{e.preventDefault();search();});
search();