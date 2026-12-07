'use strict';
// Teaching screen for a single limiting path. Opening headroom excludes other customers.
(() => {
  function assess({demand, capacity, growth, relief, year}) {
    const rows = Array.from({length: year}, (_, y) => {
      const space = capacity - y * growth;
      const need = Math.max(0, demand - space);
      const covered = Math.min(relief, demand, need);
      return {y, space, need, covered, gap: need - covered};
    });
    return {rows, first: rows.find(r => r.gap > 0), last: rows[rows.length - 1]};
  }
  if (typeof document === 'undefined') {
    if (typeof module !== 'undefined') module.exports = {assess};
    return;
  }
  const lab = document.querySelector('.grid-lab');
  if (!lab) return;
  const $ = sel => lab.querySelector(sel);
  const defaults = {book:[40,35,10,25,4], large:[500,450,20,110,5]};
  const fields = ['demand','capacity','growth','relief','year'].map(name => $('#gl-' + name));
  const slider = $('#gl-slider');
  const exportBtn = $('.gl-export');
  const body = $('tbody');
  const status = $('.gl-answer');
  const error = $('.gl-error');
  const fmt = x => x.toLocaleString('en-US');
  const mw = x => fmt(x) + ' MW';
  const period = y => y === 0 ? 'at opening' : 'in Year ' + y;
  let report = '';
  function cell(parent, tag, txt, cls) {
    const child = document.createElement(tag);
    if (cls) child.className = cls;
    child.textContent = txt;
    parent.append(child);
    return child;
  }
  function update() {
    const [demand, capacity, growth, relief, year] = fields.map(field => field.valueAsNumber);
    const input = {demand, capacity, growth, relief, year};
    if (fields[0].validity.valid && demand > 0) slider.max = String(demand);
    slider.disabled = !(demand >= 1 && fields[0].validity.valid);
    if (Number.isFinite(relief)) slider.value = String(relief);
    slider.setAttribute('aria-valuetext', mw(slider.valueAsNumber));
    let warning = '';
    fields.forEach((field, i) => {
      const valid = field.value !== '' && field.validity.valid;
      field.setAttribute('aria-invalid', String(!valid));
      if (!valid && !warning) {
        if (i === 4) warning = 'Enter a whole upgrade year from 1 to 10.';
        else warning = field.closest('label').firstElementChild.textContent +
          ' must be a whole number from ' + field.min + ' to 10,000 MW.';
      }
    });
    if (!warning && relief > demand) {
      fields[3].setAttribute('aria-invalid','true');
      warning = 'The site can reduce demand by at most ' + mw(demand) + '. Lower the guarantee or adjust the slider.';
    }
    error.hidden = !warning;
    error.textContent = warning;
    exportBtn.hidden = Boolean(warning);
    body.replaceChildren();
    status.replaceChildren();
    report = '';
    if (warning) {
      cell(status,'strong','Check the highlighted input to see the results.');
      return;
    }
    const {rows,first,last} = assess(input);
    const scale = Math.max(1,last.need);
    for (const row of rows) {
      const tr = cell(body,'tr','',row.gap ? 'gl-short' : '');
      cell(tr,'th',row.y ? 'Year ' + row.y : 'Opening').scope = 'row';
      const bar = cell(cell(tr,'td',''),'span','','gl-bar');
      bar.setAttribute('aria-hidden','true');
      cell(bar,'i','').style.width = 100 * row.covered / scale + '%';
      cell(bar,'b','').style.width = 100 * row.gap / scale + '%';
      cell(tr,'td',fmt(row.need));
      cell(tr,'td',fmt(row.gap));
    }
    let headline, explanation;
    if (first) {
      headline = 'First gap of ' + mw(first.gap) + ' ' + period(first.y);
      explanation = 'The path needs ' + mw(first.need) + ' of relief then. The site guarantees ' + mw(relief) + '. ';
      if (last.space >= 0) {
        explanation += first.y === last.y
          ? 'Secure another ' + mw(first.gap) + ' for that period or bring the upgrade forward.'
          : 'Cover each gap as it arises or bring the upgrade forward. The largest gap is ' +
            mw(last.gap) + ' in Year ' + last.y + '.';
      }
    } else if (last.need > 0) {
      headline = 'The request fits with curtailment';
      explanation = 'The site must be ready to reduce demand by up to ' + mw(last.need) + ' before the Year ' + year + ' upgrade. Verify the response before relying on it.';
    } else {
      headline = 'The full request fits without curtailment';
      explanation = 'At the tightest point, ' + mw(last.space) + ' is available for a ' + mw(demand) + ' request. The margin is ' + mw(last.space - demand) + '.';
    }
    if (last.space < 0) {
      const deficit = rows.find(r => r.space < 0);
      explanation += 'Other demand alone exceeds the limit ' + period(deficit.y) + '. Even a full site shutdown leaves a ' +
        mw(-last.space) + ' gap ' + period(last.y) + '. Plan additional relief or an earlier upgrade.';
    }
    cell(status,'strong',headline);
    cell(status,'p',explanation);
    report = ['year,requested_MW,opening_headroom_MW,annual_growth_MW,guaranteed_reduction_MW,upgrade_year,headroom_MW,required_relief_MW,covered_MW,uncovered_MW',
      ...rows.map(r => [r.y,demand,capacity,growth,relief,year,r.space,r.need,r.covered,r.gap].join(','))].join('\r\n') + '\r\n';
  }
  for (const field of fields) field.addEventListener('input',update);
  slider.addEventListener('input',() => { fields[3].value = slider.value; update(); });
  for (const btn of lab.querySelectorAll('[data-preset]')) {
    btn.addEventListener('click',() => {
      fields.forEach((field,i) => {field.value = defaults[btn.dataset.preset][i];});
      update();
    });
  }
  exportBtn.addEventListener('click', () => {
    if (!report) return;
    const link = document.createElement('a');
    link.download = 'connection-scenario.csv';
    link.href = URL.createObjectURL(new Blob([report],{type:'text/csv;charset=utf-8'}));
    lab.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href),30000);
  });
  $('.gl-controls').hidden = false;
  update();
  window.addEventListener('pageshow',update);
})();
