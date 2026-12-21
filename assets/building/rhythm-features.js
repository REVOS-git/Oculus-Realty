/* Initialize each photo carousel independently. */
document.querySelectorAll('.rhythm-carousel').forEach(root => {
  const slides = [...root.querySelectorAll('.rhythm-slide')];
  const dots = [...root.querySelectorAll('.rhythm-dot')];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const delay = parseInt(root.dataset.autoplay || '0', 10);
  let i = 0, timer = null, paused = false;
  const clip = root.querySelector('.rhythm-slide video');
  let visible = !clip;
  function show(n) {
    if (clip) { stop(); clip.pause(); clip.currentTime = 0; }
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => { const on = k === i; s.classList.toggle('is-active', on); s.setAttribute('aria-hidden', String(!on)); });
    dots.forEach((d, k) => d.setAttribute('aria-selected', String(k === i)));
    if (clip) start();
  }
  const next = () => show(i + 1), prev = () => show(i - 1);
  root.querySelector('.rhythm-next').addEventListener('click', () => { next(); restart(); });
  root.querySelector('.rhythm-prev').addEventListener('click', () => { prev(); restart(); });
  dots.forEach((d, k) => d.addEventListener('click', () => { show(k); restart(); }));
  root.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { next(); restart(); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { prev(); restart(); e.preventDefault(); }
  });
  let x0 = null, y0 = null;
  const vp = root.querySelector('.rhythm-viewport');
  if (root.classList.contains('seahawk-carousel')) {
    let lastWheel = -Infinity;
    vp.addEventListener('wheel', event => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || Math.abs(event.deltaX) < 8) return;
      event.preventDefault();
      if (event.timeStamp - lastWheel < 350) return;
      lastWheel = event.timeStamp;
      (event.deltaX > 0 ? next : prev)();
    }, { passive: false });
  }
  vp.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; stop(); }, { passive: true });
  vp.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? next : prev)();
    x0 = y0 = null; restart();
  }, { passive: true });
  vp.addEventListener('touchcancel', () => { x0 = y0 = null; restart(); });
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function start() {
    if (!visible || document.hidden) return;
    if (clip && slides[i].contains(clip)) {
      clip.play().catch(err => { if (err.name !== 'AbortError' && slides[i].contains(clip)) timer = setTimeout(next, delay); });
      return;
    }
    if (!delay || reduce || paused || timer) return; timer = setInterval(next, delay); }
  function restart() { stop(); start(); }
  if (clip) {
    clip.addEventListener('ended', next);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else { stop(); clip.pause(); }
    }).observe(vp);
  } else if (!root.classList.contains('residence-carousel')) {
  root.addEventListener('mouseenter', () => { paused = true; stop(); });
  root.addEventListener('mouseleave', () => { paused = false; start(); });
  root.addEventListener('focusin', () => { paused = true; stop(); });
  root.addEventListener('focusout', e => { if (!root.contains(e.relatedTarget)) { paused = false; start(); } });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { stop(); clip?.pause(); }
    else start();
  });
  show(0); start();
});
