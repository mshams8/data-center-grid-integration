"use strict";
for (const field of document.querySelectorAll(".ev-choose")) {
  field.addEventListener("click", event => {
    const choice = event.target.closest("button[data-result]");
    if (!choice || !field.contains(choice)) return;
    for (const btn of field.querySelectorAll("button")) btn.setAttribute("aria-pressed", String(choice === btn));
    const good = choice.dataset.valid === "true";
    field.dataset.answer = good ? "right" : "retry";
    const copy = document.createElement("strong");
    copy.textContent = good ? "Correct. " : "Look again. ";
    field.querySelector(".ev-result").replaceChildren(copy, document.createTextNode(choice.dataset.result));
  });
}
