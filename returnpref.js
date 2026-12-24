(() => {
  'use strict';
  const opt = document.getElementById('optReturn');
  const status = document.getElementById('optStatus');
  const key = 'dcgi:allow-return-count';
  function disabled() {
    opt.disabled = true;
    opt.checked = false;
    status.textContent = ' This browser has disabled storage.';
  }
  function sync() {
    try { opt.checked = localStorage.getItem(key) === 'yes'; } catch { disabled(); }
  }
  sync();
  opt.addEventListener('change', () => {
    try {
      if (opt.checked) {
        localStorage.setItem(key,'yes');
        localStorage.setItem('dcgi:previous-day',new Date().toISOString().slice(0,10));
        status.textContent = ' Preference saved. Browser privacy settings still apply.';
      } else {
        localStorage.removeItem(key);
        localStorage.removeItem('dcgi:previous-day');
        localStorage.removeItem('dcgi:previous-learning-day');
        status.textContent = ' Return counting is off. Saved dates removed.';
      }
    } catch { disabled(); }
  });
  window.addEventListener('storage',event => {
    if (!event.key || event.key === key) { sync(); status.textContent = ''; }
  });
  window.addEventListener('pageshow',sync);
})();
