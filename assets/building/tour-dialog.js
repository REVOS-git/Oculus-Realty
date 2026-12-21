/* Q3 queued: private tour inquiry dialog for the N220 pages (reuses the index.html "private-tour" form) */
(() => {
  const dialog = document.getElementById('tour-inquiry-dialog');
  const openers = [...document.querySelectorAll('[data-tour-open]')];
  if (!dialog || !openers.length || typeof dialog.showModal !== 'function') return; // no JS/dialog support: links fall back to index.html
  let opener = null;
  const focusables = () => [...dialog.querySelectorAll('button, [href], input:not([type=hidden]), textarea, select, [tabindex]:not([tabindex="-1"])')]
    .filter(el => !el.disabled && el.getClientRects().length && !el.closest('[hidden]'));
  const tour = dialog.querySelector('input[name="tour-date"]');
  function open(btn) {
    opener = btn;
    if (tour) { const d = new Date(); tour.min = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
    dialog.showModal();
    const first = dialog.querySelector('input[name="name"]');
    (first || dialog).focus({ preventScroll: true });
  }
  openers.forEach(btn => btn.addEventListener('click', e => { e.preventDefault(); open(btn); }));
  dialog.querySelector('[data-inquiry-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } });
  dialog.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); dialog.close(); return; }
    if (e.key !== 'Tab') return;
    const f = focusables(); if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
    else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
  });
  dialog.addEventListener('close', () => {
    let target = opener;
    if (target && !target.getClientRects().length) target = document.querySelector('.menu-button') || target; // opener was in the mobile menu, which closed
    if (target) target.focus({ preventScroll: true });
  });
})();
