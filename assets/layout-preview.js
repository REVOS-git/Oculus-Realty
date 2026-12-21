(() => {
  const url = new URL(location.href);
  // Inside the phone/desktop preview frame: never draw a second Layout control.
  // (Some hosts drop the ?layout-frame=1 marker, so the frame's name is checked too.)
  let framed = url.searchParams.has('layout-frame') || window.name === 'site-layout-frame';
  try { framed = framed || !!(window.frameElement && window.frameElement.closest('.site-layout-screen')); } catch (e) {}
  if (framed) return;

  const isMobileDevice = navigator.userAgentData?.mobile === true ||
    (navigator.maxTouchPoints > 0 && matchMedia('(hover: none) and (pointer: coarse)').matches);
  if (isMobileDevice) return;

  const mode = url.searchParams.get('layout');
  const forced = mode === 'desktop' || mode === 'mobile';
  const control = document.createElement('label');
  control.className = 'site-layout-control';
  control.textContent = 'Layout';
  const select = document.createElement('select');
  select.setAttribute('aria-label', 'Site layout');
  for (const [value, title] of [['auto', 'Auto'], ['desktop', 'Desktop'], ['mobile', 'Mobile']]) {
    select.add(new Option(title, value));
  }
  select.value = forced ? mode : 'auto';
  control.append(select);
  select.addEventListener('change', () => {
    const next = new URL(location.href);
    if (select.value === 'auto') next.searchParams.delete('layout');
    else next.searchParams.set('layout', select.value);
    location.href = next.href;
  });

  if (!forced) {
    document.body.append(control);
    return;
  }

  document.documentElement.classList.add('site-layout-override');
  const shell = document.createElement('main');
  shell.className = 'site-layout-shell';
  const screen = document.createElement('div');
  screen.className = 'site-layout-screen';
  shell.append(screen);
  const frame = document.createElement('iframe');
  frame.title = document.title + ' — ' + mode + ' layout';
  frame.allow = 'autoplay';
  frame.name = 'site-layout-frame';
  screen.append(frame);
  document.body.append(control, shell);

  function fit() {
    const phone = mode === 'mobile' && innerWidth >= 768;
    shell.classList.toggle('has-phone-frame', phone);
    const width = mode === 'desktop' ? 1440 : 390;
    const availableHeight = Math.max(160, innerHeight - 80);
    const scale = Math.min(1, (innerWidth - (phone ? 40 : 0)) / width,
      phone ? Math.max(.1, (availableHeight - 20) / 844) : 1);
    const height = phone ? 844 : Math.floor(availableHeight / scale);
    frame.width = width;
    frame.height = height;
    frame.style.transform = 'scale(' + scale + ')';
    screen.style.width = width * scale + 'px';
    screen.style.height = height * scale + 'px';
  }
  addEventListener('resize', fit);
  fit();

  // Keep the selected layout when a visitor follows a link between the two sites.
  const siteHosts = new Set(['oculus-realty.vercel.app', 'nautilus-220.vercel.app']);
  frame.addEventListener('load', () => {
    const page = frame.contentDocument;
    if (!page) return;
    page.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
          link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
      const next = new URL(link.href);
      if (next.origin === location.origin || !siteHosts.has(next.hostname)) return;
      event.preventDefault();
      next.searchParams.delete('layout-frame');
      next.searchParams.set('layout', mode);
      location.assign(next.href);
    });
  });

  const source = new URL(location.href);
  source.searchParams.set('layout-frame', '1');
  frame.src = source.href;
})();
