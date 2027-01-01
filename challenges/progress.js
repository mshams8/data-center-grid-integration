(() => {
 const prefix='dcgi:211:decision:';
 const cards=[...document.querySelectorAll('[data-dc-case]')];
 const frames=[...document.querySelectorAll('iframe[data-study]')];
 const memory=new Set();
 function completed(id){try{return localStorage.getItem(prefix+id)==='yes'||memory.has(id)}catch{return memory.has(id)}}
 function sync(f){
   f.contentWindow?.postMessage({event:'case-state',done:completed(f.dataset.study)},location.origin);
 }
 function paint(){
   frames.forEach(sync);
   const total=new Set();
   for(const card of cards){
     const id=card.dataset.dcCase, done=completed(id);
     if(done)total.add(id);
     card.querySelector('.dc-mark').textContent=done?'Completed ✓':'Not completed';
     card.querySelector('.dc-reset').hidden=!done;
   }
   for(const n of document.querySelectorAll('[data-dc-count]'))n.textContent=total.size+' of 6 challenges complete';
 }
 cards.forEach(card=>card.querySelector('.dc-reset').onclick=()=>{
   const id=card.dataset.dcCase;
   try{localStorage.removeItem(prefix+id)}catch{}
   memory.delete(id);paint();

   card.querySelector('a')?.focus();
 });
 window.addEventListener('message',e=>{
   const f=frames.find(x=>x.contentWindow===e.source);
   if(!f||e.origin!==location.origin||!e.data)return;
   const d=e.data;
   if(d.event==='case-ready')sync(f);
   if(d.event==='case-size'&&Number.isFinite(d.height)) f.style.height=Math.min(10000,Math.max(280,d.height))+'px';
   if(d.event==='case-focus'&&Number.isFinite(d.y))window.scrollBy(0,f.getBoundingClientRect().top+d.y-116);
   if(d.event==='case-complete'){
     const id=f.dataset.study;
     if(!completed(id)) document.dispatchEvent(new Event('dcgi:challenge'));
     let message='Completion saved in this browser for the book and course.';
     try{localStorage.setItem(prefix+id,'yes')}catch{memory.add(id);message='Storage unavailable. Completion lasts only on this page.'}
     paint();f.contentWindow.postMessage({event:'case-response',message},location.origin);
   }
 });
 window.addEventListener('storage',paint);window.addEventListener('pageshow',paint);paint();
})();
