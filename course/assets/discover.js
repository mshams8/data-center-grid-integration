(() => {
 const anchors = document.querySelectorAll(".ev-panel h3[id], .ref-kit h3[id], .prose h2[data-block][id]");
 for(const a of anchors){
   const b=document.createElement("button");
   b.type="button";b.className="sec-copy";b.textContent="Copy link";
   b.setAttribute("aria-label","Copy link to "+a.textContent.trim());
   const line=document.createElement("span");line.className="sec-tools";line.setAttribute("aria-live","polite");
   line.append(b);a.insertAdjacentElement("afterend",line);
   const loc=new URL(location.href);loc.search="";loc.hash=a.id;
   const visible=document.createElement("a");
   visible.href="#"+a.id;visible.textContent="§";visible.setAttribute("aria-label","Section permalink");
   line.prepend(visible);
   b.onclick=async()=>{
      const file=loc.protocol==="file:";
      const text=file?(loc.pathname.split("/").pop()+loc.hash):loc.href;
      try{await navigator.clipboard.writeText(text);b.textContent=file?"Relative link copied":"Link copied";
        setTimeout(()=>{b.textContent="Copy link"},2500)}
      catch{const inp=document.createElement("input");inp.readOnly=true;inp.value=text;inp.setAttribute("aria-label","Copy this link");line.replaceChildren(inp);inp.focus();inp.select()}
   };
 }
 const el=document.querySelector("#research");
 if(el && location.hash==="#teaching-lab")document.querySelector("#teaching-lab")?.scrollIntoView();
})();
