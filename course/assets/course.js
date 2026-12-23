"use strict";
const lesson = document.querySelector("[data-routes]");
if (lesson) {
  const routes = JSON.parse(lesson.dataset.routes);
  const requested = new URLSearchParams(location.search).get("path");
  const route = Object.hasOwn(routes, requested) ? routes[requested] : routes.full;
  document.querySelector("#prev").href = route.back;
  const next = document.querySelector("#next");
  next.href = route.next;
  next.textContent = route.step === route.count ? "Finish " + (route.label === "Full course" ? "course" : "path") + " →" : "Next lesson →";
  document.querySelector("#route-info").textContent = route.label + " · Step " + route.step + " of " + route.count + " · Lesson " + String(routes.full.step).padStart(2,"0");
}
for (const quiz of document.querySelectorAll(".quiz")) {
  const feedback = quiz.querySelector(".feedback");
  quiz.addEventListener("change", () => { feedback.replaceChildren(); });
  quiz.addEventListener("submit", event => {
    event.preventDefault();
    const selected = new FormData(quiz).get("answer");
    if (selected === null) return;
    const correct = selected === quiz.dataset.correct;
    const explanation = correct ? quiz.querySelector("template").content.textContent : JSON.parse(quiz.dataset.diagnostics)[Number(selected)];
    const heading = document.createElement("strong");
    heading.textContent = correct ? "Correct." : "Reconsider your choice.";
    feedback.dataset.ok = String(correct);
    feedback.replaceChildren(heading, document.createTextNode(" " + explanation));
  });
}