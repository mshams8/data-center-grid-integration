(() => {
  const form = document.querySelector("#filters");
  const cards = [...document.querySelectorAll("article")];
  const count = document.querySelector("#count");
  function filter() {
    const query = form.querySelector("#q").value.trim().toLowerCase();
    const jurisdiction = form.querySelector("#j").value;
    const status = form.querySelector("#s").value;
    const topic = form.querySelector("#topic").value;
    let total = 0;
    for (const card of cards) {
      const show = (!jurisdiction || card.dataset.j === jurisdiction) &&
        (!status || card.dataset.s === status) && (!topic || card.dataset.k.split(" ").includes(topic)) &&
        (!query || card.textContent.toLowerCase().includes(query));
      card.hidden = !show;
      if (show) total++;
    }
    count.textContent = total === 1 ? "1 matching instrument." : total + " matching instruments.";
  }
  form.hidden = false;
  form.addEventListener("input", filter);
  form.addEventListener("change", filter);
  form.addEventListener("submit", event => event.preventDefault());
  form.addEventListener("reset", () => setTimeout(filter, 0));
})();
