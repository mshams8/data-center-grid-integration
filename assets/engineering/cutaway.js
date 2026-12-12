// Figure 1.1 uses the Chapter 2 teaching case. Each state is a snapshot.
(() => {
  'use strict';
  const parts = [
    ['Grid', 'Grid intake', 416, 379],
    ['UPS', 'UPS and batteries', 645, 474],
    ['Racks', 'IT racks', 1055, 471],
    ['Cooling', 'Cooling plant', 946, 162],
    ['Standby', 'Standby generators', 259, 684]
  ];
  const states = [
    {
      name: 'Normal', title: 'Normal supply', grid: 100,
      tags: ['100 MW', 'On grid', '80 MW', '20 MW', 'Off'],
      balance: '80 MW to IT + 20 MW to cooling',
      notes: [
        'The meter counts both branches. The cooling branch connects directly to the campus bus, upstream of the UPS.',
        'The uninterruptible power supply (UPS) converts grid power to DC and back to AC for the racks. The battery is charged and ready.',
        'Rack power supplies convert the UPS output to DC. The servers draw 80 MW, while the campus imports 100 MW.',
        'Pumps, fans and chillers draw 20 MW directly from the campus bus. The IT battery does not supply this branch.',
        'The generators are off. Their breakers are open while the utility supplies the campus.'
      ]
    },
    {
      name: 'Dip', title: 'Brief voltage dip', grid: 20,
      tags: ['20 MW', 'Battery', '80 MW', '20 MW', 'Off'],
      balance: 'Grid feeds cooling only. The battery supplies 80 MW to IT.',
      notes: [
        'The utility breaker stays closed. The meter drops by 80 MW because the UPS stops drawing power while cooling rides through.',
        'The rectifier stops drawing grid power. The battery maintains the DC voltage and the inverter continues feeding the racks.',
        'The racks still draw 80 MW. The UPS changes energy source, so a drop in grid demand need not mean a loss of computing.',
        'The drives ride through this dip and keep drawing 20 MW. A deeper dip or different drive settings could interrupt cooling.',
        'This dip clears before the generator start delay expires. The battery supplies the racks until the voltage recovers.'
      ]
    },
    {
      name: 'Outage', title: 'Grid lost, generators starting', grid: 0,
      tags: ['Isolated', 'Battery', '80 MW', 'Off', 'Starting'],
      balance: 'Battery feeds IT. Cooling briefly loses power.',
      notes: [
        'The utility supply is isolated. The meter reads zero even though the servers still draw 80 MW from the battery.',
        'The battery supplies all 80 MW of IT demand. Its usable energy must last through generator startup and load pickup.',
        'The UPS inverter keeps the racks energized. They still produce heat, so the time available also depends on cooling.',
        'The pumps and fans lose power. Stored cooling and thermal inertia must bridge the gap until the drives restart.',
        'The engines start with their breakers open. Transfer waits for acceptable voltage and frequency and confirmation of utility isolation.'
      ]
    },
    {
      name: 'Backup', title: 'After generator pickup', grid: 0,
      tags: ['Isolated', 'Generator', '80 MW', '20 MW', '100 MW'],
      balance: 'Generators supply 80 MW to IT and 20 MW to cooling.',
      notes: [
        'The utility breaker stays open. Grid import is still zero, but generation now supplies the campus instead of the battery.',
        'Once generator output is stable, the rectifier takes the IT load back from the battery. Recharging waits until grid return in this example.',
        'The racks keep receiving power through the UPS. Their 80 MW now comes from the generators.',
        'The drives restart in stages to limit the load step. Once cooling returns to 20 MW, the generators carry 100 MW in total.',
        'After the transfer, the generators carry both branches. This assumes sufficient capacity and successful staged pickup.'
      ]
    },
    {
      name: 'Return', title: 'Grid restored, battery charging', grid: 110,
      tags: ['110 MW', 'Charging', '80 MW', '20 MW', 'Off'],
      balance: '80 MW to IT + 20 MW to cooling + 10 MW to recharge',
      notes: [
        'After retransfer, import rises above the original 100 MW. With a 100 MW import limit, the site would need to postpone charging or reduce other demand.',
        'The UPS draws 90 MW. It delivers 80 MW to the racks and uses 10 MW to charge the battery. Once charging ends, grid demand returns to 100 MW.',
        'Computing still draws 80 MW. The extra 10 MW at the meter is battery charging, even with no change in workload.',
        'Cooling draws its usual 20 MW after the grid takes over. Any additional cooling needed to remove accumulated heat would raise import further.',
        'After the utility supply stabilizes, the site transfers back to the grid. The generators disconnect and cool down.'
      ]
    }
  ];
  function mount(figure) {
    const original = figure.querySelector('a');
    const art = original.firstElementChild;
    const caption = figure.querySelector('figcaption');
    const unit = document.createElement('div');
    unit.className = 'dc-view';
    unit.setAttribute('role','group');
    unit.setAttribute('aria-label','Inside a data center. Interactive campus cutaway');
    const chapter = figure.hasAttribute('data-book-chapter');
    const lesson = figure.closest('.dc-lesson');
    const course = figure.classList.contains('hero-fig');
    const target = lesson ? '#experiment' : course ? 'campus-power-paths.html#experiment' : 'chapter-02.html#experiment';
    unit.innerHTML = `
      <div class="dc-heading"><strong>Inside a data center</strong><a class="dc-zoom">Enlarge ↗</a></div>
      <div class="dc-states" role="group" aria-label="Operating condition"></div>
      <div class="dc-meter">
        <div><span>Grid import</span><strong></strong></div>
        <div><b></b><span></span></div>
      </div>
      <div class="dc-invite">Example · Select a number to follow the equipment.</div>
      <div class="dc-map" role="group" aria-label="Select equipment by number"></div>
      <div class="dc-detail"><strong></strong> <span></span></div>
      <div class="dc-bottom"><details><summary>Case assumptions</summary>
        <p>These are illustrative snapshots. Compare a brief dip with a sustained outage. A double-conversion UPS protects 80 MW of IT. The 20 MW cooling branch is outside that UPS. We assume adequate battery energy, thermal margin and standby capacity. We ignore losses, other loads and switching transients.</p>
        <p>Return shows a later charging interval with 10 MW of spare import capacity. Actual transfers and charging depend on site limits, controls and equipment. A grid meter alone cannot tell which source is feeding the racks.</p>
      </details><a href="${target}">Test the power paths →</a></div>
      <div class="dc-announce" role="status" aria-atomic="true"></div>`;
    const get = selector => unit.querySelector(selector);
    get('.dc-zoom').href = art.matches('picture') ? art.querySelector('img').getAttribute('src') : art.getAttribute('src');
    get('.dc-zoom').setAttribute('aria-label','Enlarge the original data center cutaway');
    let state = 0, selected = 1;
    function control(group, label, name, onClick) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.setAttribute('aria-label',name);
      btn.addEventListener('click', onClick);
      get(group).append(btn);
      return btn;
    }
    const modes = states.map((s, i) => control('.dc-states', s.name, s.name === 'Normal' ? s.title : s.name + ' · ' + s.title, () => {
      state = i;
      render(true);
    }));
    const pins = parts.map(([short, name, x, y], i) => {
      const pin = control('.dc-map', '', (i+1) + ' ' + name, () => {
        selected = i;
        render(true);
      });
      pin.className = 'dc-pin dc-p' + (i+1);
      pin.style.left = (100*x/1536) + '%';
      pin.style.top = (100*y/1024) + '%';
      pin.innerHTML = '<span>' + (i+1) + '</span><b>' + short + '<small></small></b>';
      return pin;
    });
    function render(announce) {
      const s = states[state];
      modes.forEach((el,i) => el.setAttribute('aria-pressed',String(i===state)));
      pins.forEach((el,i) => {
        el.setAttribute('aria-pressed',String(i===selected));
        el.setAttribute('aria-label',(i+1) + ' ' + parts[i][1] + ', ' + s.tags[i]);
        el.querySelector('small').textContent = s.tags[i];
      });
      get('.dc-meter strong').textContent = s.grid + ' MW';
      get('.dc-meter b').textContent = s.title;
      get('.dc-meter div + div span').textContent = s.balance;
      get('.dc-detail strong').textContent = (selected+1) + ' · ' + parts[selected][1];
      get('.dc-detail span').textContent = s.notes[selected];
      if (announce) get('.dc-announce').textContent = [s.title, s.grid + ' MW grid import', s.balance.replace(/\.$/,''), parts[selected][1], s.notes[selected]].join('. ');
    }
    render(false);
    // Keep the original numbered illustration, caption and links for print and script-free reading.
    const picture = art.cloneNode(true);
    picture.querySelectorAll('img').forEach(img => img.alt = '');
    if (picture.tagName === 'IMG') picture.alt = '';
    get('.dc-map').prepend(picture);
    if (!chapter && !lesson) {
      const link = caption.querySelector('a');
      if (link) {
        const fig = link.cloneNode(true);
        fig.textContent = 'Figure 1.1 ↗';
        get('.dc-zoom').replaceWith(fig);
      }
    }
    original.classList.add('dc-original');
    if (!chapter) caption.classList.add('dc-original');
    figure.classList.add('dc-ready');
    figure.insertBefore(unit, original);
  }
  document.querySelectorAll('figure[data-cutaway]').forEach(mount);
})();
