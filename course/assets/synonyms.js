"use strict";
(() => {
 const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
 const dictionary=new Map();
 for(const [abbr,meaning] of Object.entries(window.DCGI.terms)){
  const full=norm(meaning.split(".")[0].split(",")[0]);
  if(full.length>62||!full.includes(" ")||/^a (related )?power electronic/.test(full))continue;
  const aliases=[norm(abbr),full];
  for(const e of aliases)dictionary.set(e,aliases);
 }
 window.passageMatch=(phrase,s)=>{
  const query=norm(phrase).replace(/\s+/g," "), t=norm(s), aliases=dictionary.get(query);
  if(aliases){
   let start=Infinity;
   for(const q of aliases){
    const at=t.search(new RegExp("\\b"+q.replace(/[.*+?^$()|[\]\\]/g,"\\$&")+"\\b","i"));
    if(at!==-1)start=Math.min(start,at);
   }
   return Number.isFinite(start)?start:-1;
  }
  if(window.labLookup){
    const {norm:clean,matches}=window.labLookup;
    const terms=clean(query).split(" ").filter(Boolean);
    if(!terms.length)return 0;
    if(!matches(clean(t),terms))return -1;
    const found=terms.map(w=>t.indexOf(w)).filter(x=>x>=0);
    return found.length?Math.min(...found):0;
  }
  const words=query.split(/\s+/).filter(Boolean);
  const positions=words.map(word=>t.indexOf(word));
  return positions.length?Math.min(...positions):0;
 };
})();
