(() => {
  const options = new URLSearchParams(location.search);
  const choice = options.get('hero') ?? 'loop';
  const preview = new Map([
    ['loop', 'daylight-hero-loop.mp4'],
    ['video', 'daylight-hero-preview.mp4'],
    ['marina', 'hero-marina-preview.mp4'],
    ['waterfront', 'hero-waterfront-preview.mp4'],
    ['facade', 'hero-facade-preview.mp4'],
  ]).get(choice);
  if (!preview || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const hero = document.querySelector('main > #home');
  const poster = hero?.querySelector(':scope > img');
  if (!poster) return;

  const video = document.createElement('video');
  video.className = 'n220-hero-video-preview';
  video.setAttribute('aria-hidden', 'true');
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.loop = true;
  video.addEventListener('playing', () => video.classList.add('is-playing'));
  video.addEventListener('error', () => video.remove());
  poster.after(video);

  const mobile = matchMedia('(max-width: 767px)');
  let visible = false;

  function selectSource() {
    const filename = choice === 'loop' && mobile.matches ? 'daylight-hero-loop-mobile.mp4' : preview;
    const source = 'assets/building/video/' + filename;
    if (video.getAttribute('src') === source) return;
    video.classList.remove('is-playing');
    video.src = source;
    if (visible) video.play().catch(() => {});
  }

  selectSource();
  mobile.addEventListener('change', selectSource);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) video.play().catch(() => {});
    else video.pause();
  }, { threshold: 0.1 }).observe(hero);
})();
