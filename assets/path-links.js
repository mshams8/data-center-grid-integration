(() => {
  const active = new URLSearchParams(location.search).get("path");
  if (!["full", "foundations", "reliability", "affordability"].includes(active)) return;
  for (const link of document.querySelectorAll("a[data-path-link]")) {
    const url = new URL(link.href, location.href);
    url.searchParams.set("path", active);
    link.href = url.href;
  }
})();
