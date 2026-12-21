const canPreview = matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
const mobilePreview = matchMedia('(max-width: 767px), (hover: none)');

document.querySelectorAll('[data-hover-preview]').forEach(card => {
  const video = card.querySelector('video');

  function updatePreview() {
    if (mobilePreview.matches) return;
    if (!canPreview.matches || !card.matches(':hover, :has(:focus-visible)')) {
      video.pause();
      video.classList.remove('is-playing');
      return;
    }

    if (!video.getAttribute('src')) video.src = video.dataset.src;
    video.play().catch(() => {});
  }

  video.addEventListener('playing', () => video.classList.add('is-playing'));
  function updatePointerPreview(event) {
    if (event.pointerType === 'mouse') updatePreview();
  }

  card.addEventListener('pointerenter', updatePointerPreview);
  card.addEventListener('pointerleave', updatePointerPreview);
  card.addEventListener('focusin', updatePreview);
  card.addEventListener('focusout', () => requestAnimationFrame(updatePreview));
  canPreview.addEventListener('change', updatePreview);
});

const tourPreviews = [...document.querySelectorAll('[data-scroll-preview] video')];
const scrollPreviews = [...document.querySelectorAll('[data-hover-preview] video, [data-scroll-preview] video')];
const tourModal = document.getElementById('video-modal');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let activeTour;
let pendingTourCheck = false;
let lastMobileResume = -Infinity;
let swipingFeature;

function prepareTour(video, preload = 'metadata') {
  if (!video) return;
  video.preload = preload;
  if (!video.getAttribute('src')) video.src = video.dataset.src;
}

function warmFirstTour() {
  const connection = navigator.connection;
  if (reducedMotion.matches || connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? '')) return;
  if (activeTour) return;
  prepareTour(tourPreviews[0], 'auto');
}

function updateTourPreview() {
  pendingTourCheck = false;
  let nextTour;
  let closest = Infinity;
  if (!document.hidden && !reducedMotion.matches && tourModal.classList.contains('hidden')) {
    if (swipingFeature && swipingFeature === activeTour) {
      const bounds = activeTour.getBoundingClientRect();
      if (bounds.bottom > 0 && bounds.top < innerHeight) {
        resumeMobilePreview();
        return;
      }
    }
    const candidates = mobilePreview.matches ? scrollPreviews : tourPreviews;
    for (const video of candidates) {
      const bounds = video.getBoundingClientRect();
      const visibleHeight = Math.min(bounds.bottom, innerHeight) - Math.max(bounds.top, 0);
      const minimumVisible = mobilePreview.matches && video === activeTour ? 0.32 : 0.5;
      if (visibleHeight < Math.min(bounds.height, innerHeight) * minimumVisible) continue;
      const centerOffset = (bounds.top + bounds.bottom - innerHeight) / 2;
      const distance = Math.abs(centerOffset);
      if (distance < closest) {
        nextTour = video;
        closest = distance;
      }
    }
  }
  // All desktop tours share a row. Map its vertical scroll progress to each card.
  if (nextTour && !mobilePreview.matches) {
    const bounds = nextTour.getBoundingClientRect();
    const row = tourPreviews.filter(video =>
      Math.abs(video.getBoundingClientRect().top - bounds.top) < 2
    );
    const span = Math.max(bounds.height, innerHeight);
    const progress = (innerHeight / 2 - (bounds.top + bounds.bottom) / 2) / span + 0.5;
    const index = Math.max(0, Math.min(row.length - 1, Math.floor(progress * row.length)));
    nextTour = row[index] ?? nextTour;
  }
  if (nextTour === activeTour) {
    resumeMobilePreview();
    return;
  }
  const previous = activeTour;
  activeTour = nextTour;
  previous?.pause();
  if (!activeTour) return;
  prepareTour(activeTour, 'auto');
  activeTour.play().catch(() => {});
  if (!navigator.connection?.saveData) {
    const candidates = mobilePreview.matches ? scrollPreviews : tourPreviews;
    prepareTour(candidates[candidates.indexOf(activeTour) + 1]);
  }
}

function resumeMobilePreview() {
  const video = activeTour;
  if (!mobilePreview.matches || !video?.paused || document.hidden ||
      reducedMotion.matches || !tourModal.classList.contains('hidden')) return;
  const bounds = video.getBoundingClientRect();
  if (bounds.bottom <= 0 || bounds.top >= innerHeight) return;
  const now = performance.now();
  if (now - lastMobileResume < 250) return;
  lastMobileResume = now;
  video.play().catch(() => {});
}

function scheduleTourCheck() {
  if (pendingTourCheck) return;
  pendingTourCheck = true;
  requestAnimationFrame(updateTourPreview);
}

if (tourPreviews.length && tourModal) {
  for (const video of tourPreviews) {
    video.addEventListener('playing', () => video.classList.add('is-playing'));
    video.addEventListener('pause', () => {
      if (mobilePreview.matches && video === activeTour) scheduleTourCheck();
    });
  }
  addEventListener('pointerdown', resumeMobilePreview, { passive: true });
  addEventListener('scroll', scheduleTourCheck, { passive: true });
  addEventListener('touchstart', event => {
    if (!mobilePreview.matches || event.touches.length !== 1) return;
    const feature = event.target.closest('[data-hover-preview]');
    const video = feature?.querySelector('video');
    if (video && video === activeTour) swipingFeature = video;
  }, { passive: true });
  function finishTouch() {
    swipingFeature = undefined;
    if (mobilePreview.matches) scheduleTourCheck();
  }
  addEventListener('touchend', finishTouch, { passive: true });
  addEventListener('touchcancel', finishTouch, { passive: true });
  addEventListener('resize', scheduleTourCheck);
  addEventListener('load', () => {
    scheduleTourCheck();
    if ('requestIdleCallback' in window) window.requestIdleCallback(warmFirstTour, { timeout: 2000 });
    else setTimeout(warmFirstTour, 250);
  });
  document.addEventListener('visibilitychange', scheduleTourCheck);
  reducedMotion.addEventListener('change', scheduleTourCheck);
  mobilePreview.addEventListener('change', scheduleTourCheck);
  new MutationObserver(scheduleTourCheck).observe(tourModal, {
    attributes: true,
    attributeFilter: ['class'],
  });
  scheduleTourCheck();
}
