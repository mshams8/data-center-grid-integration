(()=>{
 const one=(sel,p=document)=>p.querySelector(sel);
 const btn=(label,action)=>{
  const el=document.createElement('button');el.type='button';el.textContent=label;el.onclick=action;return el;
 };
 const notice=document.createElement('p');notice.id='check-complete';notice.setAttribute('role','status');
 one('#knowledge')?.append(notice);
 one('.toggle-read')?.addEventListener('click',()=>{notice.textContent=''});
 const explore=new URLSearchParams(location.search).get('mode')==='explore';
 for(const host of document.querySelectorAll('.sys-lab,.lab.practice')){
  const sys=host.matches('.sys-lab');
  const forecast=one(sys?'.sys-check':'.forecast',host);
  const modes=document.createElement('div');modes.className='modes29';modes.setAttribute('role','group');modes.setAttribute('aria-label','Lab mode');
  const guided=btn('Guided',()=>mode(false)), engineering=btn('Engineering',()=>mode(true));
  modes.append(guided,engineering);
  host.querySelector('summary').after(modes);
  function mode(free){
   guided.setAttribute('aria-pressed',String(!free));engineering.setAttribute('aria-pressed',String(free));
   if(sys){
    const checked=one('input:checked',forecast);
    host.classList.toggle('waiting29',!free&&!checked);
    forecast.hidden=free;
    skip.hidden=free||!!checked;
   }else{
    const waiting=host.classList.contains('needs-forecast');
    if(free&&waiting)one('.skip-pick',host).click();
    if(!free&&!waiting&&!one('[data-guess][aria-pressed="true"]',host))one('.retry-pick',host).click();
    forecast.hidden=free;
   }
   host.classList.toggle('engineering29',free);
  }
  const skip=btn('Skip to explore',()=>mode(true));
  if(sys){
   const predict=document.createElement('strong');predict.textContent='Predict the outcome';predict.className='predict-label29';forecast.prepend(predict);
   one('.sys-lead',host).after(forecast,skip);
   forecast.addEventListener('change',()=>mode(false));
   const actions=one('.sys-actions',host),output=document.createElement('p');
   output.className='baseline29';output.setAttribute('role','status');
   let base;
   const snapshot=()=>[...host.querySelectorAll('.sys-readings span')].map(el=>el.firstChild.textContent+' '+el.lastChild.textContent);
   const baseline=btn('Save baseline',()=>{base=snapshot();compare()});
   function compare(){if(base)output.textContent='Baseline · '+base.join(' · ')}
   actions.append(baseline);actions.after(output);
   mode(explore);
  }else{
   const skipLink=one('.skip-pick',host);
   skipLink.addEventListener('click',()=>mode(true));
   if(explore)mode(true);
   else{guided.setAttribute('aria-pressed','true');engineering.setAttribute('aria-pressed','false')}

   for(const pick of host.querySelectorAll('[data-guess]'))pick.addEventListener('click',()=>{
    const old=one('.result29',host);
    if(old)old.remove();
    const response=document.createElement('p');response.className='result29';response.setAttribute('role','status');
    response.textContent=one('.verdict',host)?.textContent||'';
    forecast.append(response);
   });
   one('.retry-pick',host).addEventListener('click',()=>one('.result29',host)?.remove());
  }
 }
 for(const plot of document.querySelectorAll('.eng-graphic,.sys-svg')){
  const zoom=btn('Enlarge diagram',()=>{
   const enlarged=plot.classList.toggle('zoom29');
   zoom.textContent=enlarged?'Fit diagram':'Enlarge diagram';
   zoom.setAttribute('aria-pressed',String(enlarged));
   if(enlarged){plot.tabIndex=0;plot.focus({preventScroll:true})}
   else plot.removeAttribute('tabindex');
  });
  zoom.className='plot29';plot.after(zoom);
 }
 const dialog=document.createElement('dialog');dialog.className='image29';dialog.setAttribute('aria-label','Full-size book figure');
 const frame=document.createElement('div'),img=document.createElement('img');frame.tabIndex=0;frame.append(img);
 const fit=btn('Fit image',()=>{img.classList.toggle('fit29');fit.textContent=img.classList.contains('fit29')?'Actual size':'Fit image'});
 dialog.append(btn('Close',()=>dialog.close()),fit,frame);
 for(const link of document.querySelectorAll('figure .figure-link,figure .enlarge29')){
  link.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey)return;
   e.preventDefault();document.body.append(dialog);
   img.src=link.href;img.alt=link.closest('figure').querySelector('img').alt;img.className='';
   fit.textContent='Fit image';dialog.showModal();frame.scrollTo(0,0);
  });
 }
 function align(){
  const target=document.getElementById(location.hash.slice(1));if(!target)return;
  if(!target.matches('.sys-lab,.practice,#offer,#connection-lab'))return;
  for(let el=target;el;el=el.parentElement)if(el.matches('details'))el.open=true;
  target.scrollIntoView({block:'start'});
 }
 addEventListener('hashchange',align);addEventListener('load',align);align();
})();
