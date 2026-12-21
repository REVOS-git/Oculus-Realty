/* On-site dining tiles.
   Tap or click a restaurant tile to start its media: SeaHawk Prime plays its video,
   The Birdie crossfades through its photos. On a mouse, hovering does the same.
   The tiles never link out; the "Visit ..." button under each tile goes to the restaurant. */
document.querySelectorAll('[data-dining-reveal]').forEach(panel => {
  const buttons = [...panel.querySelectorAll('.dining-reveal-trigger')];
  const video = panel.querySelector('video');
  const birdiePhotos = [...panel.querySelectorAll('.dining-birdie-photo')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = null;
  let timer;
  let photoIndex = 0;
  let photosReady = false;

  // Stack the Birdie photos for crossfading: one is always fully visible, so the logo
  // underneath never shows between photos.
  birdiePhotos.forEach((photo, index) => {
    photo.hidden = false;
    photo.classList.toggle('is-current', index === 0);
  });

  function loadPhotos() {
    if (photosReady) return;
    photosReady = true;
    birdiePhotos.forEach(photo => {
      photo.loading = 'eager';
      if (photo.decode) photo.decode().catch(() => {});
    });
  }

  function nextPhoto() {
    const next = birdiePhotos[(photoIndex + 1) % birdiePhotos.length];
    const advance = () => {
      birdiePhotos[photoIndex].classList.remove('is-current');
      photoIndex = birdiePhotos.indexOf(next);
      next.classList.add('is-current');
    };
    // Only fade to a photo once it has loaded; otherwise wait for it.
    if (next.complete && next.naturalWidth) advance();
    else next.addEventListener('load', advance, { once: true });
  }

  function stopAll() {
    clearInterval(timer);
    if (video) video.pause();
  }

  function show(button) {
    if (button === active) return;
    active = button;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    stopAll();
    if (video && button.contains(video)) {
      video.preload = 'auto';
      if (!reducedMotion.matches) video.play().catch(() => {});
      return;
    }
    loadPhotos();
    if (!reducedMotion.matches) timer = setInterval(nextPhoto, 2600);
  }

  // A second tap on the playing tile pauses or resumes it.
  function toggle(button) {
    if (button !== active) { show(button); return; }
    if (video && button.contains(video)) {
      if (video.paused) video.play().catch(() => {}); else video.pause();
      return;
    }
    if (timer) { clearInterval(timer); timer = null; }
    else if (!reducedMotion.matches) timer = setInterval(nextPhoto, 2600);
  }

  let lastPointer = '';
  buttons.forEach(button => {
    button.addEventListener('pointerdown', event => { lastPointer = event.pointerType; });
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') show(button);
    });
    button.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      // Mouse: hovering already started it, so a click just makes sure it's showing.
      if (lastPointer === 'mouse') show(button); else toggle(button);
    });
  });

  // Pause everything once the section scrolls away.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) { stopAll(); timer = null; active = null;
        buttons.forEach(item => item.setAttribute('aria-pressed', 'false')); }
    }, { threshold: 0 }).observe(panel);
  }
});
