// A fragment keeps the query out of the request, analytics and outbound referrers.
(() => {
  const form = document.querySelector('.ref-finder');
  if (!form) return;
  const input = form.querySelector('input');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const dest = new URL(form.action);
    const term = input.value.trim();
    if (term) dest.hash = new URLSearchParams({q:term}).toString();
    location.assign(dest);
  });
  form.hidden = false;
})();
