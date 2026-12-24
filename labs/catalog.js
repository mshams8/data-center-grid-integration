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
// Retain every link without scripting. Keep the frequent choices visible.
for(const card of document.querySelectorAll('.catalog li[data-topic]')){
 const row=card.querySelector('small:last-child'), guide=row?.querySelector('a[href*="experiments/"]');
 if(!guide)continue;
 const actions=document.createElement('div'), more=document.createElement('details'), heading=document.createElement('summary');
 actions.className='dc-actions';heading.textContent='More';heading.setAttribute('aria-label','More options for '+card.querySelector('.labtag').textContent);
 row.before(actions);actions.append(guide,more);more.append(heading,row);
}
// Leave search and filtering near the top of narrow screens.
(()=>{
 const main=document.querySelector('main'),filter=main.querySelector('.filterbar');
 const extra=document.createElement('details');
 extra.className='dc-lab-resources';extra.innerHTML='<summary>Guides, downloads and projects</summary>';
 const items=[...main.children].filter(el=>el.matches('.lab-links26,.dc-links')||el.matches('p')&&el.querySelector('#paths-filter'));
 const positions=items.map(item=>{const mark=document.createComment('resource');item.before(mark);return [item,mark]});
 const small=matchMedia('(max-width:720px)');
 function update(){
  if(small.matches){filter.before(extra);for(const item of items)extra.append(item)}
  else{for(const [item,mark] of positions)mark.after(item);extra.remove()}
 }
 update();small.addEventListener('change',update);
})();
