(()=>{
 const slot=document.querySelector('#record');
 slot.querySelector('button').onclick=()=>{if(slot.hidden)return;
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['Data Center Grid Integration — Course 2.12\nSelf-study record generated '+new Date().toLocaleDateString()+'\n13 of 13 lessons marked complete on this device.\nSelf-reported progress only. No assessment, certificate or academic credit.\n'],{type:'text/plain'}));a.download='Self-study-record.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}})();
(()=>{
 const box=document.querySelector('#record');
 if(!box)return;
 const button=document.createElement('button');button.type='button';button.textContent='Print study record';
 box.append(' ',button);
 button.onclick=()=>{
  if(box.hidden)return;
  const sheet=document.createElement('section');sheet.id='dc-print-record';
  sheet.innerHTML='<h1>Data Center Grid Integration</h1><h2>Course 2.12 · Personal study record</h2><p>Self-reported on this device · 13 of 13 lessons marked complete.</p><ol></ol><h2>300 MW connection project</h2><p>Recommended capacity and terms ____________________________________</p><p>Limiting risk and evidence ____________________________________________</p><p>Mitigation, cost allocation and next check ________________________________</p><p>Attach your own work. This record does not certify an assessment, credit or project completion.</p>';
  sheet.querySelector('h2').append(' · '+new Date().toLocaleDateString());
  for(const entry of document.querySelectorAll('.syllabus li > a > span:nth-child(2)')){
    const li=document.createElement('li');li.textContent=entry.firstChild.textContent;sheet.querySelector('ol').append(li);
  }
  document.querySelector('#dc-print-record')?.remove();document.body.append(sheet);
  window.addEventListener('afterprint',()=>sheet.remove(),{once:true});window.print();
 };
})();
