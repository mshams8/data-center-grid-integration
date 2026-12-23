// Count page views and fixed learning actions. Exclude reader input and query text.
(() => {
  'use strict';
  const host = 'mshams8.github.io';
  const root = '/data-center-grid-integration/';
  if (location.protocol !== 'https:' || location.hostname !== host ||
      !location.pathname.startsWith(root) || navigator.webdriver ||
      [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack].some(x => x === 'yes' || x === '1' || x === 1) ||
      navigator.globalPrivacyControl || /bot\b|crawler|spider|headless/i.test(navigator.userAgent)) return;
  const canonical = document.querySelector('link[rel="canonical"]')?.href;
  if (!canonical || !canonical.startsWith('https://' + host + root)) return;
  const page = new URL(canonical);
  page.hash = '';
  page.search = '';
  // Allow one fixed campaign label. Discard all other query data.
  if (new URLSearchParams(location.search).get('utm_source') === 'linkedin') page.search = '?utm_source=linkedin';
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
      ['copilot.microsoft.com', 'copilot'], ['grok.com', 'grok']
    ]);
    try {
      const ref = new URL(document.referrer);
      return ref.protocol === 'https:' ? providers.get(ref.hostname) : null;
    } catch { return null; }
  })();
  const title = document.title;
  const allowed = new Set(['course-start','experiment-start','lesson-complete','chapter-open','lesson-open','lab-open','return-day']);
  window.bookViewOnly = (type, p) => type === 'event' && (!p.name || allowed.has(p.name)) ? {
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
    if (counted.has(name)) return;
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
    if (!page.pathname.startsWith(root+'course/')) return;
    const mark = e.target.closest('.toggle-read');
    if (mark?.getAttribute('aria-pressed') === 'true') count('lesson-complete');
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
  // An optional, explicitly enabled, device-local day marker. No identifier or date is sent.
  if (/chapter-\d+\.html$/.test(page.pathname)) count('chapter-open');
  if (page.pathname.startsWith(root+'course/') && unit?.number) count('lesson-open');
  if (page.pathname.startsWith(root+'labs/')) count('lab-open');
  try {
    if(localStorage.getItem('dcgi:allow-return-count')==='yes'){
      const today=new Date().toISOString().slice(0,10),prev=localStorage.getItem('dcgi:previous-day');
      if(prev&&prev!==today) count('return-day');
      localStorage.setItem('dcgi:previous-day',today);
    }
  } catch {}
  tag.onload = () => {
    ready = true;
    window.umami?.track();
    for (const name of counted) window.umami?.track(name);
  };
  document.head.appendChild(tag);
})();
