(() => {
 const c=document.querySelector('.case');
 const form=c.querySelector('form');
 const key=Number(c.dataset.key);
 const records=[...c.querySelectorAll('[data-record]')];
 const options=form.querySelectorAll('fieldset')[1];
 const returned=c.querySelector('.returned'),verdict=c.querySelector('.verdict'),request=c.querySelector('.request');
 const decision=c.querySelector('.decision'),solution=c.querySelector('.solution'),finish=c.querySelector('.finish');
 const forecast=c.querySelector('.forecast'), first=form.querySelector('fieldset');
 const announce=c.querySelector('.notice');
 const variation=c.querySelector('.variation');
 let saved=false;
 function reflect(done){
   saved=done;
   finish.textContent=saved?'Challenge completed ✓':'Mark challenge complete';
   finish.disabled=saved;
   if(!saved)announce.textContent='';
 }
 let verified=false;
 function jump(el){
   el.focus({preventScroll:true});
   if(parent===window)el.scrollIntoView({block:'start'});
   else requestAnimationFrame(()=>parent.postMessage({event:'case-focus',y:el.getBoundingClientRect().top+scrollY},location.origin));
 }
 function clear(){
   decision.hidden=solution.hidden=verdict.hidden=request.hidden=finish.hidden=true;
   solution.open=false;
   announce.textContent='';reflect(saved);
   back.hidden=variation.hidden=true;variation.querySelector('details').open=false;
 }
 function start(){
   form.reset();form.hidden=false;
   forecast.hidden=false;
   first.hidden=options.hidden=true;
   c.querySelectorAll('textarea').forEach(t=>t.value='');
   records.forEach(r=>r.disabled=false);
   returned.replaceChildren();verified=false;clear();
 }
 forecast.querySelector('button').onclick=()=>{first.hidden=false;forecast.querySelector('button').hidden=true;jump(records[0]);};
 function receive(r){
   verified=Number(r.dataset.record)===key;
   const p=document.createElement('p'),strong=document.createElement('strong');
   strong.textContent=r.textContent;
   p.append(strong,' — '+r.dataset.evidence);returned.append(p);
   records.forEach(b=>b.disabled=true);
   options.querySelectorAll('input').forEach(i=>i.checked=false);
   options.hidden=false;clear();jump(returned);
 }
 records.forEach(r=>r.onclick=()=>receive(r));
 request.onclick=()=>receive(records[key]);
 const back=document.createElement('button');
 back.type='button';back.textContent='Revise my answer ↑';back.hidden=true;
 verdict.after(back);
 back.onclick=()=>jump(options.querySelector('input:checked'));
 
 start();
 options.onchange=clear;
 form.onsubmit=e=>{
   e.preventDefault();if(options.hidden)return;
   const choice=form.elements.answer.value;
   if(!verified){
     verdict.textContent=(choice==='unknown'?'Correct. You need another record. ':'The selected evidence cannot establish that. ')+c.dataset.gap;
     request.hidden=false;
   }else{
     const correct=choice===c.dataset.correct;
     verdict.textContent=correct?'Correct. State your recommendation before opening the solution.':options.querySelector('input:checked').dataset.hint;
     back.hidden=correct;solution.hidden=false;
     decision.hidden=finish.hidden=variation.hidden=!correct;
   }
   verdict.hidden=false;jump(verdict);
 };
 finish.onclick=()=>{
   if(parent!==window)parent.postMessage({event:'case-complete'},location.origin);
   else announce.textContent='Use the chapter or lesson to save this completion.';
 };
 window.addEventListener('message',e=>{
   if(e.source===parent && e.origin===location.origin && e.data?.event==='case-state')reflect(e.data.done);
   if(e.source===parent && e.origin===location.origin && e.data?.event==='case-response'){announce.textContent=e.data.message;reflect(true);}
 });
 c.querySelector('.again').onclick=()=>{start();forecast.querySelector('button').hidden=false;forecast.tabIndex=-1;jump(forecast);};
 if(parent!==window){
   const resize=()=>parent.postMessage({event:'case-size',height:Math.ceil(document.body.getBoundingClientRect().height)+6},location.origin);
   parent.postMessage({event:'case-ready'},location.origin);
   new ResizeObserver(resize).observe(document.body);window.addEventListener('load',resize);resize();
 }
})();
