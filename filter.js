(()=>{
 const q=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
 const options=all('[data-by]'), field=q('#find-items'), items=all('[data-topic]');
 function apply(){
 let n=0; const terms=field.value.toLowerCase().trim().split(/\s+/);
 for(const item of items){const show=terms.every(w=>item.textContent.toLowerCase().includes(w))&&options.every(o=>!o.value||item.dataset[o.dataset.by]===o.value);item.hidden=!show;n+=Number(show)}
 for(const s of all('.catalog>section'))s.hidden=!s.querySelector('[data-topic]:not([hidden])');
 q('#found').textContent=n?n+' of '+items.length+' shown':'No matches. Try a broader search.'}
 q('#clear-items').onclick=()=>{field.value='';options.forEach(o=>o.value='');apply();field.focus()};
 options.forEach(o=>o.onchange=apply);field.oninput=apply;apply()})();