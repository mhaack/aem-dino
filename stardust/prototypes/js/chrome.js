// Chrome behaviour lifted from the source's Layout / LightDarkSwitch scripts: float panels close on an
// outside click, the scheme switch cycles light → dark → auto (panel on hover at ≥1024),
// back-to-top appears past 600px of scroll, the banner fades in once the page is ready.
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('banner')?.classList.remove('entering');

  const panels = [
    ['.menu-switch', '.nav-menu-panel'],
    ['.search-switch', '.search-panel'],
  ].map(([b, p]) => [document.querySelector(b), document.querySelector(p)]).filter(([b, p]) => b && p);

  panels.forEach(([btn, panel]) => {
    btn.addEventListener('click', () => {
      const open = panel.classList.toggle('float-panel-closed');
      btn.setAttribute('aria-expanded', String(!open));
    });
  });
  document.addEventListener('click', (e) => panels.forEach(([btn, panel]) => {
    if (btn.contains(e.target) || panel.contains(e.target)) return;
    panel.classList.add('float-panel-closed');
    btn.setAttribute('aria-expanded', 'false');
  }));

  // Colour scheme
  const MODES = ['light', 'dark', 'auto'];
  const sw = document.querySelector('.scheme-switch');
  const schemePanel = document.querySelector('.scheme-panel');
  const apply = (mode) => {
    const dark = mode === 'dark' || (mode === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
    if (sw) sw.querySelectorAll('.icon').forEach((i) => i.classList.toggle('opacity-0', !i.classList.contains(`s-${mode}`)));
    if (schemePanel) schemePanel.querySelectorAll('button').forEach((b) => b.classList.toggle('current-theme-btn', b.dataset.scheme === mode));
  };
  const setMode = (mode) => { localStorage.setItem('theme', mode); apply(mode); };
  const current = () => localStorage.getItem('theme') || 'auto';
  apply(current());
  if (sw) {
    sw.addEventListener('click', () => setMode(MODES[(MODES.indexOf(current()) + 1) % MODES.length]));
    const wrap = sw.parentElement;
    sw.addEventListener('mouseenter', () => { if (schemePanel) schemePanel.classList.remove('float-panel-closed'); });
    wrap.addEventListener('mouseleave', () => { if (schemePanel) schemePanel.classList.add('float-panel-closed'); });
  }
  if (schemePanel) schemePanel.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.scheme)));

  // Back to top
  const top = document.querySelector('.back-to-top');
  if (top) top.querySelector('button').addEventListener('click', () => window.scroll({ top: 0, behavior: 'smooth' }));
  const onScroll = () => {
    if (top) top.classList.toggle('hidden', !(document.body.scrollTop > 600 || document.documentElement.scrollTop > 600));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
});
