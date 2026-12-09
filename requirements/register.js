(() => {
  const form = document.querySelector("#filters");
  const field = id => form.querySelector("#" + id);
  const cards = Array.from(document.querySelectorAll("article[data-j]"), el => ({
    el, clauses: JSON.parse(el.dataset.c), unknown: el.dataset.u.split(" "), text: el.textContent.toLowerCase()
  }));
  const count = document.querySelector("#count");
  function inRange(bound, value, unit) {
    if (value === "") return true;
    if (!bound || bound.unit !== unit || !Number.isFinite(Number(value)) || Number(value) < 0) return false;
    const n = Number(value);
    return (bound.minimum === null || (bound.lower_inclusive ? n >= bound.minimum : n > bound.minimum))
      && (bound.maximum === null || (bound.upper_inclusive ? n <= bound.maximum : n < bound.maximum));
  }
  function filter() {
    const term = field("q").value.trim().toLowerCase(), jurisdiction = field("j").value, status = field("s").value;
    const topic = field("topic").value, state = field("state").value, level = field("connection").value;
    const size = field("cap").value, unit = field("unit").value, kv = field("kv").value;
    let total = 0;
    for (const item of cards) {
      const clauseFilters = Boolean(topic || state || level || size || kv);
      const hits = item.clauses.map(c => (!topic || c.topic === topic) && (!state || c.state === state)
        && (!level || c.connection.includes(level)) && inRange(c.capacity, size, unit) && inRange(c.voltage, kv, "kV"));
      const unknownMatch = state === "Uninvestigated" && !level && !size && !kv
        && (topic ? item.unknown.includes(topic) : item.unknown.length > 0);
      const match = (!jurisdiction || item.el.dataset.j === jurisdiction) && (!status || item.el.dataset.s === status)
        && (!term || item.text.includes(term)) && (!clauseFilters || hits.some(Boolean) || unknownMatch);
      item.el.hidden = !match;
      item.el.querySelectorAll(".clauses > li").forEach((el, i) => { el.hidden = clauseFilters && !hits[i]; });
      if (match) total += 1;
    }
    count.textContent = total === 1 ? "1 matching instrument." : total + " matching instruments.";
  }
  form.hidden = false;
  form.addEventListener("input", filter);
  form.addEventListener("change", filter);
  form.addEventListener("submit", event => event.preventDefault());
  form.addEventListener("reset", () => setTimeout(filter, 0));
})();
