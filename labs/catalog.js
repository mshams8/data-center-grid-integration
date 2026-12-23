(()=>{
 const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 const items=all('li[data-topic]'),options=all('.filterbar select'),field=q('#find-items'),chip=q('#paths-filter');
 function apply(){
   let n=0;
   const query=window.labLookup.parse(field.value);
   for(const li of items){
     const search=[li.textContent,...Object.values(li.dataset)].join(' ').toLowerCase();
     li.hidden=!(window.labLookup.match(query,Number(li.querySelector(".labtag").textContent.match(/\d+/)[0]),search)&&options.every(o=>!o.value||o.value===li.dataset[o.dataset.by])&&(chip.getAttribute('aria-pressed')==='false'||li.textContent.includes('Animated single-line')));
     if(!li.hidden)n++;
   }
   for(const s of all('.catalog>section'))s.hidden=!s.querySelector('li:not([hidden])');
   q('#found').textContent=n?n+' of '+items.length+' labs shown':'No matches. Try a broader search.';
 }
 chip.onclick=()=>{chip.setAttribute('aria-pressed',chip.getAttribute('aria-pressed')!=='true');apply()};
 q('#clear-items').onclick=()=>{field.value='';options.forEach(o=>o.value='');chip.setAttribute('aria-pressed','false');apply();field.focus()};
 options.forEach(o=>o.onchange=apply);field.oninput=apply;apply();
})();
