(() => {
  'use strict';
  for (const unit of document.querySelectorAll('.pw-unit')) {
    const player = unit.querySelector('video');
    player.addEventListener('play', () => {
      for (const other of document.querySelectorAll('.pw-unit video')) {
        if (other !== player && !other.paused) other.pause();
      }
    });
    const group = unit.querySelector('.pw-options');
    const report = unit.querySelector('.pw-feedback');
    const explanation = unit.querySelector('.pw-explain');
    group.addEventListener('click', e => {
      const b = e.target.closest('button[data-answer]');
      if (!b) return;
      for (const choice of group.querySelectorAll('button')) {
        choice.setAttribute('aria-pressed', String(choice === b));
      }
      const correct = b.dataset.answer === '1';
      report.textContent = correct ? 'Correct. Check the reasoning below.' : 'Try again. Compare the two settings in the explanation below.';
      report.dataset.result = correct ? 'correct' : 'retry';
      explanation.open = true;
    });
  }
})();