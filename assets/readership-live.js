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
  const allowed = new Set(['course-start','experiment-start','lesson-complete','chapter-open','lesson-open','lab-open','return-day','returning-learner','course-complete']);
  let paused = false;
  window.addEventListener('storage', e => {
    if (e.key === 'dcgi:qa' && e.newValue) paused = true;
  });
  window.bookViewOnly = (type, p) => !paused && type === 'event' && (!p.name || allowed.has(p.name)) ? {
    ...(p.name ? {name:p.name} : {}),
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
  // Count actions once per page. Never send input values, user IDs or form text.
  const counted = new Set();
  let ready = false;
  function count(name) {
    if (paused || counted.has(name)) return;
    counted.add(name);
    if (ready) window.umami?.track(name);
  }
  document.addEventListener('input', e => {
    if (e.isTrusted && e.target.matches('input[type=range], input[type=number], select, input[type=checkbox], input[type=radio]') &&
        e.target.closest('.lab, .sys-lab, .grid-lab, .grid-study, #experiment, #connection-lab, [data-lab], .field-unit, #replay-virginia, #bench'))
      count('experiment-start');
  }, true);
  document.addEventListener('click', e => {
    if (!e.isTrusted) return;
    if (e.target.closest('.forecast .pick button, #bench button[type="submit"], .sys-lab [data-preset], #replay-virginia button')) count('experiment-start');
  });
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
  if (window.DCGI?.course && !location.hash && route && unit && route[3][0]===unit.number)
    count('course-start');
  // Both manual marking and a successful pair of quiz submissions use this transition.
  const isLesson = window.DCGI?.course && unit?.number && page.pathname.startsWith(root+'course/');
  if (/chapter-\d+\.html$/.test(page.pathname)) count('chapter-open');
  if (isLesson) count('lesson-open');
  if (page.pathname.startsWith(root+'labs/')) count('lab-open');
  if (isLesson) document.addEventListener('dcgi:completed', e => {
    if (paused) return;
    count('lesson-complete');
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
  if (isLesson || page.pathname.endsWith('/labs/bench.html'))
    seenDay('dcgi:previous-learning-day','returning-learner');
  tag.onload = () => {
    ready = true;
    window.umami?.track();
    for (const name of counted) window.umami?.track(name);
  };
  document.head.appendChild(tag);
})();
