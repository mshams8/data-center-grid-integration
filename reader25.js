(()=>{
  function reveal(){
    let el=document.getElementById(location.hash.slice(1));
    if(!el)return;
    let open=false;
    for(let p=el;p;p=p.parentElement){
      if(p.tagName==='DETAILS'&&!p.open){p.open=true;open=true;}
    }
    if(open)requestAnimationFrame(()=>el.scrollIntoView({block:'start'}));
  }
  window.addEventListener('hashchange',reveal);
  window.addEventListener('load',reveal);
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(a&&a.hash===location.hash)reveal();
  });
  reveal();
})();
