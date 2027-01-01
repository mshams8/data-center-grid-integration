// Count page views and fixed learning actions. Exclude reader input and query text.
(() => {
  'use strict';
  const host = 'mshams8.github.io';
  const root = '/data-center-grid-integration/';
  // The portfolio and course share an origin. Keep this guard identical in both.
  function excludeStudyTraffic() {
    const mode = new URLSearchParams(location.search).get('qa');
    const key = 'dcgi:qa';
    try {
      if (mode === 'all') localStorage.setItem(key, '1');
      if (mode === '1') sessionStorage.setItem(key, '1');
      if (mode === '0') {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
        sessionStorage.removeItem(key + ':burst');
      }
      if (localStorage.getItem(key) || sessionStorage.getItem(key)) return true;
    } catch {} // The explicit URL switch also works without storage.
    if (mode === '1' || mode === 'all' || window.top !== window.self ||
        navigator.webdriver || navigator.globalPrivacyControl ||
        [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack].some(v => ['1','yes',1].includes(v)) ||
        /bot\b|crawler|spider|headless|playwright|puppeteer|lighthouse|pagespeed|prerender|selenium|phantomjs/i.test(navigator.userAgent)) return true;
    // A fallback for unmarked scripted sweeps. Keep only timing in this tab.
    // Suppress from the sixth rapid load until a minute of inactivity.
    try {
      const now = Date.now(), burst = key + ':burst';
      const times = JSON.parse(sessionStorage.getItem(burst) || '[]');
      const recent = times.filter(t => now >= t && now - t <= 8000);
      const sweeping = (times.length === 6 && now - times[5] < 60000) || recent.length >= 5;
      sessionStorage.setItem(burst, JSON.stringify(sweeping ? Array(6).fill(now) : [...recent, now]));
      return sweeping;
    } catch { return false; }
  }
  if (location.protocol !== 'https:' || location.hostname !== host ||
      !location.pathname.startsWith(root) || excludeStudyTraffic()) return;
  const canonical = document.querySelector('link[rel="canonical"]')?.href;
  if (!canonical || !canonical.startsWith('https://' + host + root)) return;
  const page = new URL(canonical);
  page.hash = '';
  page.search = '';
  // Allow one fixed campaign label. Discard all other query data.
  const utmAllow = new Set(['linkedin','youtube','github','ieee','newsletter','syllabus','scholar','zenodo']);
  const utm = new URLSearchParams(location.search).get('utm_source');
  if (utmAllow.has(utm)) page.search = '?utm_source=' + utm;
  let source = '';
  try {
    const ref = new URL(document.referrer);
    if (ref.protocol === 'https:' && ref.hostname !== host) source = ref.origin + '/';
  } catch {}
  // Only count referrals from known HTTPS hosts. Exclude paths and queries.
  const assistantReferrer = (() => {
    const providers = new Map([
      ['chatgpt.com', 'chatgpt'], ['chat.openai.com', 'chatgpt'],
      ['perplexity.ai', 'perplexity'], ['www.perplexity.ai', 'perplexity'],
      ['claude.ai', 'claude'], ['gemini.google.com', 'gemini'],
      ['copilot.microsoft.com', 'copilot'], ['grok.com', 'grok'],
      ['deepseek.com', 'deepseek'], ['chat.deepseek.com', 'deepseek'],
      ['kagi.com', 'kagi'], ['you.com', 'you'],
      ['notebooklm.google.com', 'notebooklm'], ['phind.com', 'phind'], ['meta.ai', 'metaai']
    ]);
    try {
      const ref = new URL(document.referrer);
      return ref.protocol === 'https:' ? providers.get(ref.hostname) : null;
    } catch { return null; }
  })();
  const title = document.title;
  const allowed = new Set(['course-start','path-complete','challenge-complete','search-used','search-result-open','experiment-result','experiment-start','lesson-complete','chapter-open','lesson-open','lab-open','return-day','returning-learner','course-complete']);
  // Only fixed categories are permitted as event data. Never send a query, answer or input.
  const categories = new Set(['full','foundations','reliability','affordability',
    'workload','meter','workshop','replay','connection','embedded','book','course','question','guide','lab','resource','publication']);
  const safeCategory = v => typeof v==='string' && (categories.has(v)||/^lab-(?:[1-9]|[1-3][0-9]|4[0-8])$/.test(v));
  let paused = false;
  window.addEventListener('storage', e => {
    if (e.key === 'dcgi:qa' && e.newValue) paused = true;
  });
  window.bookViewOnly = (type, p) => !paused && type === 'event' && (!p.name || allowed.has(p.name)) ? {
    ...(p.name ? {name:p.name} : {}),
    ...(p.name && safeCategory(p.data?.category) ? {data:{category:p.data.category}} : {}),
    website: p.website, hostname: host, url: page.href, title, referrer: source,
    screen: p.screen, language: p.language
  } : null;
  const tag = document.createElement('script');
  tag.src = 'https://cloud.umami.is/script.js';
  tag.async = true;
  tag.referrerPolicy = 'no-referrer';
  Object.assign(tag.dataset, {
    websiteId: 'df36b220-bfd1-4695-94ee-a1aec11bcead', domains: host,
    autoTrack: 'false', beforeSend: 'bookViewOnly', doNotTrack: 'true',
    excludeHash: 'true', excludeSearch: 'true', errors: 'false', performance: 'false'
  });
  // One action per category per page, including actions before the tracker loads.
  const counted = new Map();
  let ready = false;
  const send = ([name,category]) => window.umami?.track(name,category ? {category} : {});
  function count(name, value) {
    const category=safeCategory(value) ? value : '';
    const key=name+'/'+category;
    if (paused || counted.has(key)) return;
    counted.set(key,[name,category]);
    if (ready) send([name,category]);
  }
  // Catalogue IDs, independent of the legacy internal data-lab numbers.
  const labs = {
    "campus": 1,
    "dip": 2,
    "dip-counter": 3,
    "dc-hold-up": 4,
    "spectrum": 5,
    "cluster-timing": 6,
    "shaft-response": 7,
    "sampled-spectrum": 8,
    "voltage-screen": 9,
    "weak-grid": 10,
    "converter": 11,
    "smoothing-options": 12,
    "dispatch": 13,
    "perc1": 14,
    "held-out-dip": 15,
    "frequency-response": 16,
    "headroom": 17,
    "billing": 18,
    "deferral": 19,
    "risk-deferral": 20,
    "storage-coordination": 21,
    "import-recovery": 22,
    "voltage-fluctuation": 23,
    "ohio-dips": 24,
    "recovery-clock": 25,
    "shared-connection": 26,
    "impedance-scan": 27,
    "model-holdout": 28,
    "ringdown": 29,
    "cooling-shift": 30,
    "dip-envelope": 31,
    "source-recovery": 32,
    "repeat-reserve": 33,
    "retain-import": 34,
    "startup-drift": 35,
    "strength-gain": 36,
    "shared-mode": 37,
    "commissioning-fit": 38,
    "recovery-balance": 39,
    "baseline-window": 40
  };
  const model = page.pathname.match(/\/models\/(4[1-5])\.html$/);
  const workshop = page.pathname.startsWith(root+'ssti/');
  const bench = page.pathname.endsWith('/labs/bench.html');
  const mitigation = page.pathname.endsWith('/ssti/mitigation.html');
  const search = page.pathname===root+'search.html';
  function activity(e) {
    const t=e.target, click=e.type==='click';
    if (!e.isTrusted || !(t instanceof Element)) return;
    if (search) {
      if (click && t.closest('#results li a')) count('search-result-open',t.closest('li').dataset.type);
      return;
    }
    // The bench reports its own validated actions, including keyboard submission.
    if (bench || t.closest('.forecast, .quiz, #choices, #prediction')) return;
    if (!click && (!t.matches('select,input[type=range],input[type=number],input[type=checkbox]') || !t.validity.valid)) return;
    if (click && !t.closest('button')) return;
    let category;
    if (page.pathname===root+'replay.html' && t.closest('#play,#time,#speed,#repeat,#show,#meter-case,#meter-width,#meter-edge')) {
      category=t.closest('[id^=meter-]')?'meter':'replay';
    } else if (model && t.closest('main') && (!click || t.closest('#play,#back,#next,#pxPlay,[data-length],[data-dip],[data-case],[data-pick],[data-preset]'))) {
      category='lab-'+model[1];
    } else if (mitigation && t.closest('#controls,#time,#instant,#play,#after')) {
      category='lab-'+(['#lab-47','#lab-48'].includes(location.hash)?location.hash.slice(-2):'46');
    } else if (workshop && !mitigation && t.closest('#screen,#sweep,#replay,#ups') &&
        (!click || t.closest('#peak,#back,#play,#start,#ups-play,#pair'))) {
      category='workshop';
    } else if (t.closest('.switch-case button,#workload-traces')) {
      category='workload';
    } else if (t.closest('#replay-virginia,.field-unit') && (!click || t.closest('button:not([download])'))) {
      category='replay';
    } else if (t.closest('.grid-lab,#connection-lab') && !click) {
      category='connection';
    } else {
      const panel=t.closest('.lab,.sys-lab,.grid-study,#experiment');
      if (!panel || (click && !t.closest('[data-set],[data-apply],[data-preset]'))) return;
      const n=labs[panel.dataset.model || panel.id];
      category=n?'lab-'+n:'embedded';
    }
    count('experiment-start',category);
  }
  document.addEventListener('input',activity,true);
  document.addEventListener('click',activity,true);
  if (bench) document.addEventListener('dcgi:bench',e=>{
    const n=labs[e.detail?.id];
    if (Number.isInteger(n)) count(e.detail.result?'experiment-result':'experiment-start','lab-'+n);
  });
  if (search) document.addEventListener('dcgi:search',()=>count('search-used'));
  document.addEventListener('dcgi:challenge',()=>count('challenge-complete'));
  if (assistantReferrer) {
    const section = page.pathname.startsWith(root+'course/') ? 'course' :
      ['labs','experiments','questions'].includes(page.pathname.slice(root.length).split('/')[0]) ? 'guides' : 'book';
    const eventName = 'ai-referral-' + assistantReferrer + '-' + section;
    allowed.add(eventName);
    count(eventName);
  }
  const path = new URLSearchParams(location.search).get('path');
  const route = window.DCGI?.paths?.find(p=>p[0]===path);
  const unit = window.DCGI?.entries?.find(e=>e.file===page.pathname.split('/').pop());
  // A link scan or reload can open a lesson. Require an explicit path launch
  // in this tab or a learning action on its first lesson before counting a start.
  const startKey='dcgi:launch';
  document.addEventListener('click',e=>{
    const a=e.isTrusted && e.target.closest?.('a[href]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || a.target==='_blank') return;
    const dest=new URL(a.href);
    if (dest.origin===location.origin && dest.pathname.startsWith(root+'course/') && !dest.hash &&
        categories.has(dest.searchParams.get('path')) && !dest.searchParams.has('preview')) {
      try {sessionStorage.setItem(startKey,dest.pathname+'?'+dest.searchParams.get('path'))} catch {}
    }
  },true);
  if (window.DCGI?.course && !location.hash && route && unit && route[3][0]===unit.number &&
      !new URLSearchParams(location.search).has('preview')) {
    let started=false;
    const begin=()=>{
      if (started) return;
      started=true;
      try {
        const key='dcgi:started:'+window.DCGI.version+':'+path;
        if(sessionStorage.getItem(key))return;
        sessionStorage.setItem(key,'1');
      } catch {}
      count('course-start',path);
    };
    try {
      const launch=sessionStorage.getItem(startKey);
      sessionStorage.removeItem(startKey);
      if (launch===location.pathname+'?'+path) begin();
    } catch {}
    const engage=e=>{
      if(e.isTrusted && e.target.closest?.('main button,main input,main select,main summary'))begin();
    };
    document.addEventListener('click',engage,true);
    document.addEventListener('input',engage,true);
  }
  // Both manual marking and a successful pair of quiz submissions use this transition.
  const isLesson = window.DCGI?.course && unit?.number && page.pathname.startsWith(root+'course/');
  if (/chapter-\d+\.html$/.test(page.pathname)) count('chapter-open');
  if (isLesson) count('lesson-open');
  if (model || workshop || page.pathname.startsWith(root+'labs/')) count('lab-open');
  if (isLesson) document.addEventListener('dcgi:completed', e => {
    if (paused) return;
    count('lesson-complete');
    if (e.detail?.pathDone && route && path!=='full') {
      try {
        const key='dcgi:path-finished:'+window.DCGI.version+':'+path;
        if (!localStorage.getItem(key)) {
          localStorage.setItem(key,'1');
          count('path-complete',path);
        }
      } catch {}
    }
    if (!e.detail?.fullCourse) return;
    const key = 'dcgi:course-finished:' + window.DCGI.version;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key,'1');
      count('course-complete');
    } catch {} // Do not guess whether this browser has finished before.
  });

  // The only cross-day markers are optional UTC dates. Never send those dates.
  const seenDay = (key, eventName) => {
    try {
      if (paused || localStorage.getItem('dcgi:allow-return-count') !== 'yes') return;
      const today = new Date().toISOString().slice(0,10);
      const previous = localStorage.getItem(key);
      if (today === previous) return;
      localStorage.setItem(key, today);
      if (previous && previous < today) count(eventName);
    } catch {}
  };
  seenDay('dcgi:previous-day','return-day');
  if (isLesson || bench || model || workshop)
    seenDay('dcgi:previous-learning-day','returning-learner');
  tag.onload = () => {
    ready = true;
    window.umami?.track();
    for (const action of counted.values()) send(action);
  };
  document.head.appendChild(tag);
})();
