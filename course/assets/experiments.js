"use strict";
(() => {
  const panel = document.querySelector("#experiment");
  if (!panel) return;
  const find = s => panel.querySelector(s);
  const controls = Array.from(panel.querySelectorAll(".lab-inputs input, .lab-inputs select"));
  const inputs = () => Object.fromEntries(controls.map(el => [el.name, Number(el.value)]));
  const editor = find("#lab-source");
  const original = editor.defaultValue;
  const readout = find(".lab-reading");
  const message = find(".lab-message");
  const results = find(".lab-comparison");
  const run = find(".lab-run");
  const stop = find(".lab-stop");
  const live = find(".lab-live");
  const fmt = value => value === null ? "Infeasible" : value.toLocaleString("en-US", {maximumFractionDigits:5});
  const base = Object.fromEntries(controls.map(el => {
    const value = el.tagName === "SELECT" ? el.querySelector("option[selected]").value : el.defaultValue;
    return [el.name, Number(value)];
  }));
  let initialized = false;
  let current = null;
  let reference = null;
  let trial = null;
  let timer, engine;

  function loadEngine() {
    if (!engine) engine = new Promise((resolve,reject) => {
      const script = document.createElement("script");
      script.src = "../assets/python-local.js";
      script.onload = () => resolve(URL.createObjectURL(new Blob([window.labPythonSource], {type:"text/javascript"})));
      script.onerror = () => {
        engine = null;
        reject(Error("Extract the complete ZIP so the local Python engine is available."));
      };
      document.head.append(script);
    });
    return engine;
  }

  function caseText() {
    return "case = " + JSON.stringify(inputs(), null, 4);
  }
  function program(source) {
    return source + "\n\n" + caseText() + "\nresult = solve(case)\n";
  }
  function running(active) {
    stop.disabled = !active;
    run.disabled = active || !current;
  }
  function cancelTrial() {
    if (trial) trial.terminate();
    trial = null;
    running(false);
  }
  function stale() {
    if (trial || results.childElementCount || message.textContent) {
      message.textContent = "Inputs or code changed. Run again to compare.";
    }
    cancelTrial();
    results.replaceChildren();
  }
  // Account for the order of floating-point operations in equivalent expressions.
  const equivalent = (a,b) => a === b || (
    Number.isFinite(a) && Number.isFinite(b) &&
    Math.abs(a-b) <= Math.max(1e-10,1e-10*Math.max(Math.abs(a),Math.abs(b))));
  function compare(values) {
    const table = document.createElement("table");
    const titles = table.createTHead().insertRow();
    for (const title of ["Quantity", "Chart model", "Your run"]) {
      const head = document.createElement("th");
      head.scope = "col";
      head.textContent = title;
      titles.append(head);
    }
    const body = table.createTBody();
    for (const key of new Set([...Object.keys(current),...Object.keys(values)])) {
      const row = body.insertRow();
      row.insertCell().textContent = key.replaceAll("_"," ");
      for (const data of [current,values]) {
        row.insertCell().textContent = Object.hasOwn(data,key) ? fmt(data[key]) : "—";
      }
      if (!equivalent(current[key], values[key])) {
        row.className = "lab-changed";
        if (Number.isFinite(current[key]) && Number.isFinite(values[key])) {
          const diff = values[key] - current[key];
          const delta = document.createElement("small");
          delta.style.display = "block";
          delta.textContent = "Change " + (diff>0?"+":"") + (Math.abs(diff)<0.00001?diff.toExponential(3):fmt(diff));
          row.cells[2].append(delta);
        }
      }
    }
    results.append(table);
  }

  // The reference worker never executes reader edits. Each trial gets a fresh
  // interpreter so errors, imports and long-running loops cannot affect the plot.
  run.onclick = async () => {
    if (!current) return;
    results.replaceChildren();
    running(true);
    message.textContent = "Running your calculation…";
    try {
      const worker = new Worker(await loadEngine());
      trial = worker;
      const finish = ({error,values,log}) => {
        if (trial !== worker) return;
        cancelTrial();
        if (error) {
          message.textContent = "Check your edit. " + error;
        } else {
          const changed = Object.keys(values).length !== Object.keys(current).length ||
            Object.entries(values).some(([key,v])=>!equivalent(current[key],v));
          message.textContent = changed ? "Your calculation differs from the chart model." : "All returned values match the chart model within numerical tolerance.";
          compare(values);
        }
        if (log) message.textContent += "\n" + log;
      };
      worker.onmessage = e => finish(e.data);
      worker.onerror = e => finish({error:e.message});
      worker.postMessage({code:program(editor.value)});
      setTimeout(()=>finish({error:"Time limit reached. Check any loops."}),5000);
    } catch (e) {
      cancelTrial();
      message.textContent = String(e);
    }
  };
  stop.onclick = () => {
    cancelTrial();
    message.textContent = "Stopped. You can edit and run again.";
  };
  editor.oninput = stale;
  find(".lab-restore").onclick = () => {
    editor.value = original;
    stale();
    message.textContent = "Original code restored. The inputs above still apply.";
  };
  find(".lab-save").onclick = () => {
    const script = "# Data Center Grid Integration | Mohamed Shamseldein\n# " +
      find("summary strong").textContent + "\n\n" + program(editor.value) +
      'for key, value in result.items():\n    print(key, value)\n';
    const url = URL.createObjectURL(new Blob([script], {type:"text/plain;charset=utf-8"}));
    const a = document.createElement("a");
    a.href = url;
    a.download = panel.dataset.model + ".py";
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
  };
  const csvButton = document.createElement("button");
  csvButton.type = "button";
  csvButton.className = "case-export";
  csvButton.textContent = "Download reference results (CSV)";
  csvButton.disabled = true;
  find(".lab-save").after(csvButton);
  csvButton.onclick = () => {
    if (current) window.downloadEngineeringCase(panel.dataset.model, inputs(), current);
  };
  function show(r,c) {
    csvButton.disabled = false;
    const [first,second,third,graph,decision] = window.labPlots[panel.dataset.model](c,r);
    const display = value => typeof value === "number" ? Number(value.toFixed(2)).toLocaleString("en-US") : value;
    find(".lab-meters").innerHTML = [first,second,third].map(([title,v,u]) =>
      `<div><span>${title}</span><strong>${display(v)} <small>${u}</small></strong></div>`).join("");
    find(".lab-chart").innerHTML = graph;
    readout.textContent = decision;
    live.setAttribute("aria-busy","false");
    current = r;
    panel.dispatchEvent(new CustomEvent("lab-values",{detail:{r,c,base,changes:JSON.parse(find(".lab-scenario").dataset.apply)}}));
    running(false);
  }
  function failure(error) {
    if (reference) reference.terminate();
    reference = null;
    find(".lab-meters").replaceChildren();
    find(".lab-chart").replaceChildren();
    readout.textContent = `The local chart could not run. Download the Python script below. ${error}`;
    live.setAttribute("aria-busy","false");
  }
  let revision = 0;
  function refresh() {
    for (const el of controls) {
      if (el.type !== "range") continue;
      const value = el.value+" "+el.dataset.unit;
      el.setAttribute("aria-valuetext",value);
      find(`output[for="${el.id}"]`).textContent = value;
    }
    const c = inputs();
    find(".lab-case").textContent = caseText();
    find(".lab-variant").hidden = controls.every(el => c[el.name] === base[el.name]);
    const stat = panel.dataset.model==="converter" && c.device===1;
    if (panel.dataset.model==="converter") find('[name="usable_MWh"]').disabled = stat;
    current=null;
    csvButton.disabled = true;
    stale();
    live.setAttribute("aria-busy","true");
    clearTimeout(timer);
    const request = ++revision;
    timer = setTimeout(async () => {
      try {
        const url = await loadEngine();
        if (request!==revision) return;
        if (!reference) {
          reference = new Worker(url);
          reference.onerror = e => failure(e.message);
          reference.onmessage = ({data}) => {
            if (data.request!==revision) return;
            if (data.error) failure(data.error);
            else show(data.values,inputs());
          };
        }
        reference.postMessage({code:program(original),request});
      } catch(e) { failure(e); }
    },45);
  }
  function set(values) {
    for (const el of controls) el.value = values[el.name];
    refresh();
  }
  controls.forEach(el=>el.addEventListener("input",refresh));
  find(".lab-reset").onclick = () => set(base);
  const scenario = find(".lab-scenario");
  scenario.onclick = () => set({...inputs(), ...JSON.parse(scenario.dataset.apply)});
  const zoom = find(".lab-zoom");
  zoom.onclick = () => {
    const drawing = find(".lab-drawing");
    const enlarged = drawing.classList.toggle("expanded");
    zoom.setAttribute("aria-pressed",String(enlarged));
    zoom.textContent = enlarged ? "Fit chart to screen" : "Enlarge chart";
    if (enlarged) drawing.setAttribute("tabindex","0");
    else drawing.removeAttribute("tabindex");
  };
  const quiz = find(".lab-question");
  const answer = find("#lab-answer");
  const feedback = quiz.querySelector('[role="status"]');
  answer.oninput = () => { feedback.textContent=""; };
  quiz.onsubmit = event => {
    event.preventDefault();
    const response = answer.value.trim().replace(/^\./, "0.");
    const numeric = /^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(response);
    if (!numeric) {
      feedback.textContent = "Enter a number using a decimal point. You can include thousands separators.";
      feedback.dataset.correct = "false";
      return;
    }
    const diff = Math.abs(Number(response.replaceAll(",", "")) - Number(quiz.dataset.correct));
    const ok = diff <= Number(quiz.dataset.tolerance)+1e-9;
    feedback.textContent = ok ? "Correct. " + quiz.querySelector(":scope > details > p").textContent :
      "Try again. " + quiz.dataset.hint;
    feedback.dataset.correct = String(ok);
  };
  function start() {
    if (!panel.open || initialized) return;
    initialized=true;
    refresh();
  }
  panel.addEventListener("toggle",start);
  function openHash() {
    if (location.hash!=="#experiment") return;
    panel.open=true;
    start();
    panel.scrollIntoView();
  }
  for (const link of document.querySelectorAll('a[href="#experiment"]')) {
    link.addEventListener("click", () => { panel.open=true; start(); });
  }
  window.addEventListener("hashchange",openHash);
  openHash();
  start();
})();
