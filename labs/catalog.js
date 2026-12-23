(()=>{
 const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 const items=all('li[data-topic]'),options=all('.filterbar select'),field=q('#find-items'),chip=q('#paths-filter');
 function apply(){
   let n=0;
   const words=field.value.toLowerCase().trim().split(/\s+/);
   const matches=new Set(window.findExperiments(field.value).map(r=>r[0]));
   const numbered=/^(?:(?:experiment|lab|laboratory)\s*#?\s*)?\d{1,2}$/i.test(field.value.trim());
   for(const li of items){
     const search=[li.textContent,...Object.values(li.dataset)].join(' ').toLowerCase();
     li.hidden=!((matches.has(Number(li.querySelector(".labtag").textContent.match(/\d+/)[0]))||(!numbered&&words.every(w=>search.includes(w))))&&options.every(o=>!o.value||o.value===li.dataset[o.dataset.by])&&(chip.getAttribute('aria-pressed')==='false'||li.textContent.includes('Animated single-line')));
     if(!li.hidden)n++;
   }
   for(const s of all('.catalog>section'))s.hidden=!s.querySelector('li:not([hidden])');
   q('#found').textContent=n?n+' of '+items.length+' labs shown':'No matches. Try a broader search.';
 }
 chip.onclick=()=>{chip.setAttribute('aria-pressed',chip.getAttribute('aria-pressed')!=='true');apply()};
 q('#clear-items').onclick=()=>{field.value='';options.forEach(o=>o.value='');chip.setAttribute('aria-pressed','false');apply();field.focus()};
 options.forEach(o=>o.onchange=apply);field.oninput=apply;apply();
})();
