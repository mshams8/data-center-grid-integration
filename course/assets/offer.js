(()=>{
 const form=document.querySelector('#memo29'),msg=form.querySelector('#check29'),fields=form.elements;
 const key='dcgi:offer:'+location.pathname,flags=[...form.querySelectorAll('input[type=checkbox]')];
 const warn=()=>form.querySelector('#save29').textContent='Browser storage unavailable. Download your memo before leaving.';
 try{
  const record=JSON.parse(localStorage.getItem(key)||'{}');
  for(const el of fields)if(el.name&&Object.hasOwn(record,el.name)){
   if(el.type==='checkbox')el.checked=true;else el.value=record[el.name];
  }
 }catch{warn()}
 form.oninput=()=>{
  msg.textContent='';
  try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(new FormData(form))))}catch{warn()}
 };
 form.onsubmit=e=>{
  e.preventDefault();
  const notes=[];
  const firm=Number(fields.firm.value);
  if(firm!==5)notes.push('Your continuous offer '+(firm>5?'exceeds the Year 3 margin.':'leaves capacity unused.')+' Subtract 100 MW of other demand from 105 MW.');
  if(fields.plan.value!=='stage')notes.push(fields.plan.value==='firm'?'At opening, 70 + 40 = 110 MW already exceeds the limit.':'After a 25 MW cut the site draws 15 MW, still 10 MW over the Year 3 cap.');
  if(flags.some(x=>!x.checked))notes.push('Address the unchecked conditions before recommending service.');
  if(!fields.text.value.trim())notes.push('Write your recommendation.');
  msg.textContent=notes.length?notes.join(' '):'Your offer fits this screen. Annual caps are 35, 25, 15 and 5 MW. A 25 MW cut leaves 15 MW of import. Year 3 needs another 10 MW of relief or a lower import. If the upgrade slips, other demand alone exceeds the path limit by 5 MW in Year 4. Check your memo for independent relief and an explicit hold point.';
 };
 form.querySelector('#export29').onclick=()=>{
  const lines=['Data Center Grid Integration · Lesson 13','Illustrative 40 MW case · Learner draft','Continuous import (MW) — '+(fields.firm.value||'Undecided'),'Offer — '+fields.plan.selectedOptions[0].textContent,
  ...flags.map(x=>(x.checked?'[x] ':'[ ] ')+x.parentNode.textContent.trim()),'',fields.text.value,'','Self-check',msg.textContent||'Unchecked draft'];
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));a.download='connection-recommendation.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 };
})();
