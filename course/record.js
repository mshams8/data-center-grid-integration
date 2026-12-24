(()=>{
 const slot=document.querySelector('#record'),count=document.querySelector('[data-progress]');
 function refresh(){slot.hidden=!/^13 of 13 lessons complete/.test(count.textContent)}
 new MutationObserver(refresh).observe(count,{childList:true,subtree:true,characterData:true});refresh();
 slot.querySelector('button').onclick=()=>{refresh();if(slot.hidden)return;
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['Data Center Grid Integration — Course 2.10\nSelf-study record generated '+new Date().toLocaleDateString()+'\n13 of 13 lessons marked complete on this device.\nSelf-reported progress only. No assessment, certificate or academic credit.\n'],{type:'text/plain'}));a.download='Self-study-record.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}})();