(()=>{
if (window.top!==window || document.querySelector('#ms-global'))return;
// If the common stylesheet is unavailable, keep section switching and reader
// controls usable. Apply only on a missing theme, before creating the header.
if (!getComputedStyle(document.documentElement).getPropertyValue('--ms-sans').trim()) {
  const fallback = document.createElement('style');
  fallback.id = 'ms-navigation-fallback';
  fallback.textContent = `
:root{--ms-bg:#fafbf8;--ms-ink:#102d3c;--ms-teal:#005f58;--ms-deep:#00433f;--ms-tint:#e3f1ec;--ms-muted:#455e66;--ms-rule:#ccdcd6;--ms-serif:Georgia,'Times New Roman',serif;--ms-sans:'Segoe UI',Arial,sans-serif;--ms-gap:clamp(1rem,3vw,2rem)}
#ms-global,#ms-foot,.ms-local{position:static;box-sizing:border-box;width:100%;max-width:none;margin:0;padding:0;color:var(--ms-ink);background:var(--ms-bg);font:1rem/1.4 var(--ms-sans);border-block:1px solid var(--ms-rule)}
#ms-global>div,#ms-foot>div,.ms-local{max-width:1240px;margin:auto;padding:.6rem var(--ms-gap);display:flex;align-items:center;justify-content:space-between;gap:.5rem;flex-wrap:wrap;box-sizing:border-box}
#ms-global nav,#ms-foot nav{display:flex;align-items:center;flex-wrap:wrap;gap:.25rem;position:static;margin:0;padding:0;width:auto}
#ms-global a,#ms-foot a,.ms-local a{display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;color:var(--ms-ink);padding:.4rem .65rem;font:600 1rem/1.3 var(--ms-sans);text-decoration:none}
#ms-global .ms-name{font:1.35rem var(--ms-serif);padding:0;gap:.6rem}
#ms-global b{display:grid;place-items:center;background:var(--ms-ink);color:white;border-radius:50%;width:34px;height:34px;font:1rem var(--ms-serif)}
#ms-global [aria-current],#ms-global a:hover,#ms-foot a:hover{background:var(--ms-tint);text-decoration:underline;text-underline-offset:.25em}
a.ms-skip:not(:focus){position:absolute!important;left:-9999px!important}
@media(max-width:800px){#ms-global>div{padding:.25rem .6rem;gap:0}#ms-global nav{width:100%;justify-content:space-between}#ms-global nav a{font-size:clamp(.8rem,3.8vw,1rem);padding:.2rem .25rem}}
`;
  document.head.appendChild(fallback);
}
const base='/data-center-grid-integration/', path=location.pathname;
const section=(path.startsWith(base+'labs/')||path===base+'replay.html')?'Labs':path.startsWith(base+'teach/')?'Teach':path.startsWith(base+'course/')?'Course':path.startsWith(base)?'Book':'Portfolio';
const links={'Portfolio':'/','Book':base,'Course':base+'course/','Labs':base+'labs/','Teach':base+'teach/'};
const menu=Object.entries(links).map(([label,url])=>'<a href="'+url+'"'+(section===label?' aria-current="true"':'')+'>'+label+'</a>').join('');
for(const existing of document.querySelectorAll('body>header:not([role])'))existing.setAttribute('role','presentation');
const top=document.createElement('header');top.id='ms-global';top.setAttribute('role','banner');
top.innerHTML='<div><a href="/" class="ms-name"><b aria-hidden="true">MS</b>Mohamed Shamseldein</a><a class="ms-search" href="'+base+'search.html" aria-label="Search book, course and engineering resources"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>Search</a><nav aria-label="Switch section">'+menu+'</nav></div>';
const requestedPath=new URLSearchParams(location.search).get("path");
if(["full","foundations","reliability","affordability"].includes(requestedPath)){
  top.querySelector(".ms-search").href=base+"search.html?path="+requestedPath;
}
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
// Reuse the lesson navigation on phones, keeping links and path state intact.
(()=>{
 const row=document.querySelector('.study-row'), local=document.querySelector('body>nav.local29');
 if(!row||!local)return;
 const menu=document.createElement('details'),panel=document.createElement('div');
 menu.className='dc-jump';menu.innerHTML='<summary>Sections</summary>';menu.append(panel);
 const slots=[local,document.querySelector('.lesson-top .jump')].filter(Boolean).map(n=>{
  const mark=document.createComment('navigation');n.before(mark);return [n,mark];
 });
 const small=matchMedia('(max-width:720px)');
 function mount(){
  if(small.matches){row.append(menu);for(const [n] of slots)panel.append(n)}
  else {for(const [n,m] of slots)m.after(n);menu.remove();menu.open=false}
 }
 mount();small.addEventListener('change',mount);
 document.addEventListener('click',e=>{if(!menu.contains(e.target)||e.target.closest('a'))menu.open=false});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.firstChild.focus()}});
 const counter=document.querySelector('details#dip-counter');
 if(counter){
  const target=()=>document.getElementById(location.hash.slice(1));
  if(small.matches&&!counter.contains(target()))counter.open=false;
  window.addEventListener('hashchange',()=>{if(counter.contains(target()))counter.open=true});
 }
})();
// Keep reading preferences local. Diagrams and media retain their original colors.
(()=>{
 const bar=document.querySelector('#study-nav');
 if(!bar)return;
 const box=document.createElement('label');box.className='dc-tone';
 box.innerHTML='Reading theme <select><option value="light">Light</option><option value="sepia">Sepia</option><option value="dark">Dark</option></select>';
 const picker=box.querySelector('select'),key='dcgi:reading-theme';
 function apply(mode){
   picker.value=['sepia','dark'].includes(mode)?mode:'light';
   document.documentElement.dataset.tone=picker.value;
 }
 try{apply(localStorage.getItem(key))}catch{apply('light')}
 picker.onchange=()=>{apply(picker.value);try{localStorage.setItem(key,picker.value)}catch{}};
 const list=bar.querySelector('#browse-list');
 if(list)list.before(box);else bar.append(box);
 const cite=document.querySelector('#study-cite');
 if(cite&&!cite.querySelector('a[href$="zenodo.24952482"]')){
  const all=document.createElement('p');
  all.innerHTML='Sharing the latest edition? <a href="https://doi.org/10.5281/zenodo.24952482">Use the permanent link for all editions</a>. Cite the edition you used for a specific result.';
  cite.append(all);
 }
})();
