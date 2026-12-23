'use strict';
const filter = document.querySelector('#find');
if (filter) {
  const cards = Array.from(document.querySelectorAll('.grid article'));
  const refresh = () => {
    const words = filter.value.trim().toLowerCase().split(/\s+/);
    for (const card of cards) {
      const haystack = (card.textContent+' '+card.dataset.tags).toLowerCase();
      card.hidden = !words.every(w => haystack.includes(w));
    }
    const count = cards.filter(c => !c.hidden).length;
    document.querySelector('#count').textContent = count ? count+' of '+cards.length+' results' : 'No match. Try a shorter term or a lab number.';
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
