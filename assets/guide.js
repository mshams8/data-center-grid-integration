'use strict';
const filter = document.querySelector('#find');
if (filter) {
  const cards = Array.from(document.querySelectorAll('.grid article'));
  const refresh = () => {
    const term=filter.value.trim();
    const query=window.labLookup.parse(term);
    const labs=cards.some(c=>c.dataset.lab);
    const words=term.toLowerCase().split(/\s+/);
    for (const card of cards) {
      const haystack=card.textContent+' '+card.dataset.tags;
      card.hidden=labs?!window.labLookup.match(query,Number(card.dataset.lab),haystack):
        !words.every(w=>haystack.toLowerCase().includes(w));
    }
    const count=cards.filter(c=>!c.hidden).length;
    const status=document.querySelector('#count');
    status.textContent=count?count+' of '+cards.length+' results':labs?'No match in this list. ':'No matching sources. Try a region or authority.';
    if(!count && labs){
      const link=document.createElement('a');
      link.href='../search.html#'+new URLSearchParams({q:term});
      link.textContent="Search all resources";
      status.append(link);
    }
  };
  filter.addEventListener('input',refresh);
  refresh();
}
const text = document.querySelector('#citation');
if (text && navigator.clipboard) {
  const b = document.querySelector('#copy');
  b.hidden = false;
  b.onclick = async () => {
    try { await navigator.clipboard.writeText(text.textContent); b.textContent = 'Citation copied'; }
    catch { b.textContent = 'Select the citation above to copy'; }
  };
}
