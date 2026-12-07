/* One visit across the book and companion. Only coarse counters leave the browser. */
(() => {
  const script = document.currentScript;
  const endpoint = script?.dataset.endpoint || "";
  const local = ["localhost","127.0.0.1","[::1]"].includes(location.hostname);
  if (!/^https?:$/.test(location.protocol) || !endpoint || (!local && !script.dataset.live) ||
      navigator.webdriver || navigator.doNotTrack === "1" || navigator.globalPrivacyControl ||
      /bot\b|spider|crawler|headless|slurp|preview|lighthouse|facebookexternalhit|curl\//i.test(navigator.userAgent)) return;
  const service = new URL(endpoint,location.href);
  if (service.origin !== location.origin) return;
  const area = window.DCGI.course ? "course" : "book";
  const page = location.pathname.split("/").pop() || "index.html";
  const key = "dcgi:visit:v1:" + service.pathname;
  let storage;
  for(const group of ["localStorage","sessionStorage"]){
    try{const s=window[group];s.setItem(key+":probe","1");s.removeItem(key+":probe");storage=s;break}catch{}
  }
  const ai={
    ChatGPT:["chatgpt.com","chat.openai.com"],Claude:["claude.ai","claude.com"],
    Gemini:["gemini.google.com"],Perplexity:["perplexity.ai"],Copilot:["copilot.microsoft.com"]
  };
  function source(){
    const hint=(new URLSearchParams(location.search).get("utm_source")||"").trim().toLowerCase();
    let host="";
    try {host=new URL(document.referrer).hostname.toLowerCase()} catch {}
    for(const [name,domains] of Object.entries(ai)){
      if(name.toLowerCase()===hint||domains.includes(hint))return name;
    }
    const hints={linkedin:"LinkedIn",youtube:"YouTube",google:"Search",bing:"Search",ieee:"Professional",cigre:"Professional",webinar:"Professional",university:"Teaching",teaching:"Teaching",email:"Email"};
    if(Object.hasOwn(hints,hint))return hints[hint];
    if(!host||host===location.hostname)return "Direct or unknown";
    const domains={...ai,LinkedIn:["linkedin.com","lnkd.in"],YouTube:["youtube.com","youtu.be"],Search:["google.com","google.ca","bing.com","duckduckgo.com"],Professional:["ieee.org","ieee-pes.org","cigre.org"]};
    return Object.keys(domains).find(n=>domains[n].some(d=>host===d||host.endsWith("."+d)))||"Other";
  }
  // Earlier preview windows can keep their address and locally saved progress.
  const destination=local && ["18763","18764"].includes(location.port) ?
    fetch("/api/feedback",{credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store"})
    .then(r=>r.json()).then(x=>{
      if(x.audience===2||x.service!=="dcgi-feedback-v1")return service;
      const dest=new URL(service);dest.port="18765";return dest;
    }).catch(()=>service) : Promise.resolve(service);
  function send(event,extra={}){
    const msg={area,page,event,entry:false,touch:false,source:"None",...extra};
    destination.then(url=>{
      const same=url.origin===location.origin;
      return fetch(url,{method:"POST",mode:same?"same-origin":"cors",credentials:"omit",
        referrerPolicy:"no-referrer",headers:{"Content-Type":same?"application/json":"text/plain"},
        body:JSON.stringify(msg),keepalive:true});
    }).catch(()=>{});
  }
  const expiry=1800000;
  let opened=false,last=0;
  const once=new Set();
  function mark(force=false,action=""){
    if(document.visibilityState!=="visible"||document.prerendering)return;
    const run=()=>{
      const now=Date.now(),day=Math.floor(now/86400000);
      let s={};
      try{s=JSON.parse(storage?.getItem(key)||"{}")||{}}catch{}
      if(typeof s!=="object"||Array.isArray(s))s={};
      const entry=!!storage&&(!s.last||now-s.last>=expiry||now<s.last);
      const repeat=entry&&!!s.last&&now>=s.last;
      if(entry){s.book=s.course=false;s.marks=[];once.clear()}
      const touch=!!storage&&!s[area];
      const gap=field=>s[field]===day?0:Number.isInteger(s[field])&&s[field]<day?Math.min(99999,day-s[field]):100000;
      const seen=storage?gap("day"):0,again=repeat?gap("returnDay"):0;
      s.day=day;if(repeat)s.returnDay=day;
      if(force||entry||touch||seen)send("view",{entry,touch,source:entry?source():"None",seen,again,repeat});
      s[area]=true;s.last=last=now;
      if(action){
        const id=area+":"+page+":"+action;
        if(!Array.isArray(s.marks))s.marks=[];
        if(storage?!s.marks.includes(id):!once.has(id)){send(action);s.marks.push(id);once.add(id)}
      }
      try{storage?.setItem(key,JSON.stringify(s))}catch{}
    };
    if(navigator.locks?.request)navigator.locks.request(key,run).catch(()=>{});else run();
  }
  // Accrue visible, focused time until a minute after the last interaction.
  let from=0,until=0,credit=0;
  const visible=()=>document.visibilityState==="visible"&&!document.prerendering;
  function clock(start=false,flush=false,stop=false){
    const now=Date.now();
    if(from)credit+=Math.max(0,Math.min(now,until)-from);
    if(start)until=now+60000;
    from=!stop&&visible()&&document.hasFocus()?now:0;
    if((flush||credit>=15000)&&credit>=1000){
      const seconds=Math.min(60,Math.floor(credit/1000));credit%=1000;
      send("active",{seconds});
    }
  }
  function start(){
    if(!visible())return;
    mark(!opened);opened=true;clock(true);
  }
  start();
  document.addEventListener("visibilitychange",()=>visible()?start():clock(false,true,true));
  document.addEventListener("prerenderingchange",start);
  window.addEventListener("pageshow",e=>{if(e.persisted){opened=false;start()}});
  window.addEventListener("pagehide",()=>clock(false,true,true));
  window.addEventListener("blur",()=>clock(false,true,true));
  window.addEventListener("focus",()=>{if(visible()){clock(true);if(opened&&Date.now()-last>=expiry)mark()}});
  setInterval(()=>{if(from)clock(false,true)},15000);
  for(const t of ["pointerdown","keydown","scroll","input"])document.addEventListener(t,e=>{
    if(!e.isTrusted||!visible())return;
    clock(true);
    if(t==="input"&&e.target.closest?.(".lab-inputs"))mark(false,"lab");
    else if(Date.now()-last>30000)mark();
  },{passive:true});
  document.addEventListener("click",e=>{
    if(!opened||!visible()||!e.isTrusted)return;
    const a=e.target.closest("a[href]");
    if(e.target.closest('.toggle-read[aria-pressed="true"]'))return mark(false,"complete");
    if(e.target.closest(".lab-scenario,.lab-run"))return mark(false,"lab");
    if(e.target.closest("#copy-reference"))return send("cite_click");
    if(!a||a.origin!==location.origin)return;
    const p=a.pathname.toLowerCase();
    if(/\/citations\/.+\.(bib|ris|json)$/.test(p))send("cite_click");
    else if(p.endsWith(".pdf"))send("pdf_click");
    else if(p.endsWith(".zip")||p.endsWith(".csv")||p.endsWith(".json"))send("resource_click");
  });
})();
