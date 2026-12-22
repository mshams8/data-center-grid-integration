(()=>{
 const frame=document.getElementById('campus-replay');
 let watcher;
 function attach(){
  const root=frame.contentDocument?.querySelector('main');
  if(!root)return;
  const fit=()=>{const h=Math.ceil(root.getBoundingClientRect().height)+4;if(h>10)frame.style.height=h+'px'};
  watcher?.disconnect();watcher=new ResizeObserver(fit);watcher.observe(root);fit();
 }
 frame.addEventListener('load',attach);attach();
})();