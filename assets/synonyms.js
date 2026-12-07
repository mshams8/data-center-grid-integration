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
  const words=query.split(/\s+/).filter(Boolean);
  const positions=words.map(word=>t.indexOf(word));
  return positions.length?Math.min(...positions):0;
 };
})();
