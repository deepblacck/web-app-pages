'use strict';
const loader = document.querySelector('.site-loader');
if (loader) {
  const active = new Set();
  let showTimer, navigationTimeout;
  function setBusy(source, on) {
    if (on) active.add(source); else active.delete(source);
    if (!active.size) { clearTimeout(showTimer); showTimer = undefined; loader.hidden = true; }
    else if (loader.hidden && showTimer === undefined) { showTimer = setTimeout(() => { showTimer = undefined; if (active.size) loader.hidden = false; }, 150); }
  }
  if (document.readyState !== 'complete') { setBusy('page', true); window.addEventListener('load', () => setBusy('page', false), { once: true }); }
  window.addEventListener('pageshow', () => { clearTimeout(navigationTimeout); setBusy('navigation', false); setBusy('page', false); });
  window.addEventListener('pagehide', () => { clearTimeout(navigationTimeout); for (const key of active) setBusy(key, false); });
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
    const next = new URL(link.href);
    if (next.origin !== location.origin || (next.pathname === location.pathname && next.search === location.search)) return;
    setBusy('navigation', true);
    clearTimeout(navigationTimeout);
    navigationTimeout = setTimeout(() => setBusy('navigation', false), 8000);
  });
  document.addEventListener('site:account-wait', event => setBusy('account', event.detail));
}

const backdrop = document.querySelector('[data-pointer-bg]');
if (backdrop) {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let queued = 0, x, y, first = true;
  const reset = () => { if (queued) cancelAnimationFrame(queued); queued = 0; first = true; backdrop.classList.remove('is-following'); };
  window.addEventListener('pointermove', event => {
    if (!motion.matches || (event.pointerType !== 'mouse' && event.pointerType !== 'pen')) return;
    x = event.clientX; y = event.clientY;
    if (queued) return;
    queued = requestAnimationFrame(() => { queued = 0; backdrop.style.setProperty('--pointer-x', `${x}px`); backdrop.style.setProperty('--pointer-y', `${y}px`); if (first) { first = false; backdrop.classList.add('is-following'); } });
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', reset);
  window.addEventListener('blur', reset);
  motion.addEventListener('change', reset);
}

const platformBar = document.querySelector('.home-platforms .social-bar');
if (platformBar) {
  let touched = false;
  platformBar.addEventListener('pointerdown', event => { touched = event.pointerType === 'touch'; });
  platformBar.addEventListener('click', event => {
    if ((event.pointerType === 'touch' || (touched && event.detail > 0)) && !platformBar.classList.contains('is-revealed')) { event.preventDefault(); platformBar.classList.add('is-revealed'); }
    touched = false;
  });
  document.addEventListener('pointerdown', event => { if (!platformBar.contains(event.target)) platformBar.classList.remove('is-revealed'); });
}
