(()=>{
if (window.top!==window || document.querySelector('#ms-global'))return;
const base='/data-center-grid-integration/', path=location.pathname;
const section=path.startsWith(base+'labs/')?'Labs':path.startsWith(base+'teach/')?'Teach':path.startsWith(base+'course/')?'Course':path.startsWith(base)?'Book':'Portfolio';
const links={'Portfolio':'/','Book':base,'Course':base+'course/','Labs':base+'labs/','Teach':base+'teach/'};
const menu=Object.entries(links).map(([label,url])=>'<a href="'+url+'"'+(section===label?' aria-current="true"':'')+'>'+label+'</a>').join('');
for(const existing of document.querySelectorAll('body>header:not([role])'))existing.setAttribute('role','presentation');
const top=document.createElement('header');top.id='ms-global';top.setAttribute('role','banner');
top.innerHTML='<div><a href="/" class="ms-name"><b aria-hidden="true">MS</b>Mohamed Shamseldein</a><nav aria-label="Switch section">'+menu+'</nav></div>';
const main=document.querySelector('main')||document.querySelector('[role="main"]');
if(main){main.id||='ms-content';
let skip=document.querySelector('body>a.skip,body>a.skip-link,body>a.pw-skip');
if(!skip){skip=document.createElement('a');skip.textContent='Skip to content'}
skip.href='#'+main.id;skip.classList.add('ms-skip');document.body.prepend(skip,top)}else document.body.prepend(top);
const bottom=document.createElement('div');bottom.id='ms-foot';bottom.setAttribute('role','contentinfo');
bottom.innerHTML='<div><strong>Mohamed Shamseldein</strong><nav aria-label="Site footer">'+menu.replace('Portfolio','Home')+'<a href="/publications/">Publications</a><a href="/#contact">Contact</a><a href="'+base+'index.html#reader-privacy">Privacy</a><a href="/downloads/Mohamed-Shamseldein-Academic-CV.pdf">Academic CV</a></nav></div>';
for(let f of document.querySelectorAll('body>footer')){
 if(section==='Portfolio' && !f.querySelector('[id]')&&!f.id)f.remove();
 else {const d=document.createElement('div'); d.className='ms-local';d.append(...f.childNodes);if(f.id)d.id=f.id;f.replaceWith(d)}
}
document.body.append(bottom);
for(const a of document.links)if(a.hostname==='mshams8.github.io')a.href=a.pathname+a.search+a.hash;
})();
;(()=>{
 for(const v of document.querySelectorAll('video[poster*="pscad/media/"],video[poster^="media/"]')){
  if(!v.poster.includes('/pscad/media/')||v.closest('.ms-film26'))continue;
  const wrap=document.createElement('div');wrap.className='ms-film26';v.before(wrap);wrap.append(v);
  const b=document.createElement('button');b.type='button';b.textContent='▶';b.setAttribute('aria-label','Play '+(v.getAttribute('aria-label')||'PSCAD tutorial'));
  v.controls=false;wrap.append(b);
  const reveal=()=>{b.hidden=true;v.controls=true};
  const start=()=>{reveal();v.focus({preventScroll:true});v.play().catch(()=>{v.controls=true})};
  b.onclick=start;v.addEventListener('play',reveal);v.addEventListener('click',()=>{if(!b.hidden)start()});
 }
})();
