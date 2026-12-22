(()=>{
 const b=document.querySelector('#paths-filter'),input=document.querySelector('#find-items');
 function show(){document.querySelector('#clear-items').click();input.value='Animated single-line';input.dispatchEvent(new Event('input'));b.focus({preventScroll:true})}
 b.addEventListener('click',show);
 if(location.hash==='#paths-filter')show();
})();