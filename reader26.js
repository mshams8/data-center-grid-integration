(()=>{
const $=s=>document.querySelector(s);
if($('#query')&&$('#search-form')){
 let timer;$('#query').addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(()=>$('#search-form').requestSubmit(),220)});
}
for(const region of document.querySelectorAll('.table-scroll')){
 const hint=document.createElement('span');hint.className='hint26';hint.textContent='Scroll horizontally for more columns →';region.before(hint);
 const update=()=>hint.hidden=region.scrollWidth<=region.clientWidth+1;
 update();new ResizeObserver(update).observe(region);
}
for(const img of document.querySelectorAll('article figure img')){
 img.loading='eager';img.decoding='async';img.style.opacity='1';
}
if($('.reading article')&&$('.study-bar')){
 const back=document.createElement('button');back.id='ms-back';back.hidden=true;back.type='button';back.setAttribute('aria-label','Back to top');back.title='Back to top';back.textContent='↑';document.body.append(back);
 back.onclick=()=>{window.scrollTo(0,0);$('#ms-global a')?.focus({preventScroll:true})};
 const line=document.createElement('div');line.id='ms-read';line.setAttribute('aria-hidden','true');$('.study-bar').append(line);
 function update(){const total=document.documentElement.scrollHeight-innerHeight;line.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,total)))+')';back.hidden=scrollY<innerHeight}
 window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);update();
}
})();
