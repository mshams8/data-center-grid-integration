/* A local, self-assessed engineering record. Only plain text enters the export. */
"use strict";
window.mountAssessment = function({read,write,ledgerRows,draftState,scoreLines,scoreSummary}){
 const tests=[
  ['Ride-through','What does the grid meter read during the dip?',
   ['14 MW','21 MW','35 MW'],1,
   'The UPS draws 0.50 × 1.0 × 28 = 14 MW from the grid. Add 7 MW of cooling. The battery supplies the other 14 MW to IT, so the meter misses the 24 MW minimum by 3 MW.',
   'Count the cooling branch once. The grid meter excludes battery output.','ride-through-and-return','3'],
  ['Mitigation','Would 1.2 pu of active current and a 7 MW/s return meet both limits?',
   ['Both limits pass','Only the dip limit passes','Both limits fail'],2,
   'Even at 1.2 pu the site draws 16.8 + 7 = 23.8 MW. Under these assumptions 24 MW needs at least 17/14 ≈ 1.2143 pu. A 7 MW/s return also exceeds 5 MW/s. Revisit the input design and ramp control, then retest both.',
   'Calculate the UPS input on 28 MVA and compare each limit separately.','select-mitigation','6'],
  ['Oscillation','The 30-report/s meter shows a 7 Hz component in real power. What should you request?',
   ['Synchronized waveform data and the meter’s filter response','A controller tuned to exactly 7 Hz','A larger battery based on the reported amplitude'],0,
   'A 23 Hz component can appear at 7 Hz at this reporting rate. Check the original waveform, timing and filtering before attributing a frequency, amplitude or cause.',
   'Several frequencies can produce the same samples. What evidence distinguishes them?','oscillations-and-shafts','4'],
  ['Model validation','Which evidence would test the proposed fix?',
   ['An unchanged steady-state power flow','A single matching peak','Measured grid MW, voltage and controller timing against the model'],2,
   'Match initial conditions, minimum import, delay, ramp and repeated events. Resolve fast control interactions with EMT where needed and compare the response with test records.',
   'A matching peak alone says little about the delay or recovery.','models-and-validation','8'],
  ['Operating limits','What if the control needed for a conditional connection fails?',
   ['Keep the full import until the next review','Apply the agreed fallback limit and verify import at the meter','Assume the battery will cover every event'],1,
   'Specify the trigger, responsible party, action time and safe fallback before energization. Confirm the response at the connection meter. Withhold any increment that depends on unavailable relief.',
   'What action keeps import within the studied envelope when the control is unavailable?','operating-handover','9']
 ];
 const facts='Test the 40 MW request at an opening import of 35 MW. A 28 MVA UPS supplies 28 MW of IT and the grid supplies 7 MW of cooling throughout. At the UPS input, voltage dips to 0.50 pu for 150 ms. Assume 1.0 pu active input current during the dip, unity power factor, no losses and uninterrupted IT. Grid import then rises at 7 MW/s.';
 const limits='Example operating limits during this test only: at least 24 MW of grid import during the dip and a return ramp no faster than 5 MW/s. These are teaching assumptions. The annual path limits and the 25 MW curtailment commitment apply to a different test.';
 const make=(tag,txt,cls='')=>{const node=document.createElement(tag);if(cls)node.className=cls;if(txt)node.textContent=txt;return node};
 const block=make('section','','eng-case');block.id='reliability-check';
 const heading=make('h3','Can the site meet its operating limits?');
 const counter=make('p','','eng-count');counter.setAttribute('role','status');
 block.append(make('span','40 MW case  /  Reliability review','eng-tag'),heading,make('p',facts),make('p',limits,'eng-criteria'),counter);
 const rows=tests.map(([topic,prompt,choices,correct,why,hint,url,num],i)=>{
  const row=make('fieldset'),answer=make('div','','eng-explain');
  row.append(make('legend',(i+1)+'. '+prompt));
  const inputs=choices.map((desc,k)=>{
   const radio=make('input'),label=make('label');
   radio.type='radio';radio.name='finding-'+i;radio.value=k;
   radio.addEventListener('change',()=>write({engineering:{...read().engineering,[i]:k}}));
   label.append(radio,make('span',desc));row.append(label);return radio;
  });
  answer.setAttribute('aria-live','polite');
  row.append(answer);block.append(row);
  return {inputs,answer};
 });
 block.append(make('p','Use these findings when you write both offers. Describe the change you would require before relying on the site’s response.','eng-tail'));
 document.querySelector('#memo .path-chart').after(block);
 const destination=make('div','','eng-export'),exportBtn=make('button','Download both offers and assessment'),label=make('p');
 exportBtn.type='button';exportBtn.id='assessment-report';
 destination.append(make('h3','Data Center Connection Assessment Report'),label,exportBtn,make('small','HTML file · Open offline or print to PDF. Answers stay on this device.'));
 document.querySelector('#project .file-actions').before(destination);
 const ok=(r,i)=>r.engineering?.[i]===tests[i][3];
 const count=r=>tests.filter((t,i)=>ok(r,i)).length;
 const finished=r=>count(r)===5&&[0,1,2].every(i=>r['checked'+i]===true)&&draftState()==='Self-reviewed';
 function update(){
  const r=read();
  const status=count(r)+' of 5 findings supported';
  if(counter.textContent!==status)counter.textContent=status;
  rows.forEach(({inputs,answer},i)=>{
   const val=r.engineering?.[i],t=tests[i];
   if(answer.dataset.choice===String(val))return;
   inputs.forEach((radio,k)=>radio.checked=val===k);
   answer.dataset.choice=String(val);answer.replaceChildren();answer.hidden=!Number.isInteger(val);
   if(answer.hidden)return;
   answer.dataset.ok=String(ok(r,i));
   const link=make('a','Review Lesson '+t[7]+' →');
   link.href=t[6]+'.html';
   const path=new URLSearchParams(location.search).get('path');
   if(['full','foundations','reliability','affordability'].includes(path))link.search='?path='+path;
   answer.append(make('strong',ok(r,i)?'Supported. ':'Try again. '),document.createTextNode(ok(r,i)?t[4]:t[5]),document.createTextNode(' '),link);
  });
  const missing=[0,1,2].filter(i=>r['checked'+i]!==true).length;
  label.textContent=finished(r)?'Self-review complete. The report includes your findings, three calculations and both offers.':'Draft · '+status+' · '+(3-missing)+' of 3 calculations checked · Offers: '+draftState().toLowerCase()+'. You can download your work at any time.';
 }
 document.addEventListener('case-record-changed',update);
 update();
 exportBtn.onclick=()=>{
  const r=read(),page=document.implementation.createHTMLDocument('Data Center Connection Assessment Report');
  const charset=make('meta');charset.setAttribute('charset','utf-8');
  const viewport=make('meta');viewport.name='viewport';viewport.content='width=device-width, initial-scale=1';
  page.head.prepend(charset,viewport);
  page.head.append(make('style','body{max-width:47rem;margin:3rem auto;padding:0 5%;font:1rem/1.55 system-ui;color:#172f40;overflow-wrap:anywhere}h1,h2,h3{line-height:1.2;break-after:avoid}h2{color:#006856;border-top:2px solid #007864;padding-top:1rem;margin-top:2rem}p{white-space:pre-wrap}section{break-inside:avoid}small{color:#435768}@media print{body{margin:0;padding:0;font-size:10.5pt}}'));
  const body=page.body;
  body.append(make('small','Data Center Grid Integration · Course 2.11 · '+new Date().toISOString().slice(0,10)+' UTC'),make('h1',page.title),make('strong',finished(r)?'Self-review complete':'Draft · Items remain open'),make('p','Illustrative student assessment for a 40 MW request. This exercise does not authorize a connection. Written decisions are self-reviewed.'),make('h2','1. Capacity and cost exposure'),make('p','105 MW path. Other demand starts at 70 MW and grows by 10 MW each year. No firm generator credit. The customer guarantees up to 25 MW of curtailment from 40 MW. The applicant must secure the equipment order.'));
  ledgerRows().forEach(([name,summary,filled],i)=>{
   body.append(make('h3',name),make('p',filled?((r['checked'+i]===true?'Checked':r['checked'+i]===false?'Revisit':'Unchecked')+' · '+summary):'Unanswered'));
  });
  body.append(make('h2','2. Reliability and operating evidence'),make('p',facts),make('p',limits));
  tests.forEach(([topic,prompt,options,correct,why,hint],i)=>{
   const area=make('section'),val=r.engineering?.[i];
   area.append(make('h3',topic+' · '+(ok(r,i)?'Supported':'Open')),make('p',prompt),make('strong',options[val]||'Unanswered'),make('p',ok(r,i)?why:hint));body.append(area);
  });
  const f=document.getElementById('memo29');
  if(f){
    body.append(make('h3','Proposed service'),make('p','Continuous MW through Year 3 — '+(f.elements.firm.value||'Undecided')+'\n'+f.elements.plan.selectedOptions[0].textContent));
    for(const flag of f.querySelectorAll('input[type=checkbox]'))body.append(make('p',(flag.checked?'[x] ':'[ ] ')+flag.parentNode.textContent.trim()));
    body.append(make('p',document.getElementById('check29').textContent||'Numerical offer not checked.'));
  }
  body.append(make('h2','3. Connection decision'),make('p','Offer status · '+draftState()),make('h3','Upgrade at the start of Year 4'),make('p',r.first||'No draft yet.'),make('h3','Delay to the start of Year 5'),make('p',r.revised||'No revised offer yet.'),make('h3','Self-review'));
  body.append(make('p',scoreSummary()));
  scoreLines().forEach(line=>body.append(make('p',line)));
  body.append(make('small','Mohamed Shamseldein · https://mshams8.github.io/data-center-grid-integration/course/connection-decision.html#project'));
  const link=make('a');link.download='Data-Center-Connection-Assessment-Report.html';link.href=URL.createObjectURL(new Blob(['<!doctype html>\n'+page.documentElement.outerHTML],{type:'text/html;charset=utf-8'}));
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
 };
};
