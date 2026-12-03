'use strict';
const loader = document.querySelector('.site-loader');
if (loader) {
  const active = new Set();
  let showTimer, navigationTimeout;
  function setBusy(source, on) {
    if (on) active.add(source); else active.delete(source);
    if (!active.size) {
      clearTimeout(showTimer);
      showTimer = undefined;
      loader.hidden = true;
    } else if (loader.hidden && showTimer === undefined) {
      showTimer = setTimeout(() => {
        showTimer = undefined;
        if (active.size) loader.hidden = false;
      }, 150);
    }
  }
  if (document.readyState !== 'complete') {
    setBusy('page', true);
    window.addEventListener('load', () => setBusy('page', false), { once: true });
  }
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
  const light = backdrop.querySelector('.pointer-light');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let frame = 0, targetX, targetY, x, y, last = 0;
  function reset() {
    cancelAnimationFrame(frame); frame = 0; last = 0; x = y = undefined;
    backdrop.classList.remove('is-following');
  }
  function paint(now) {
    const dt = last ? Math.min(42, now - last) : 16;
    last = now;
    const ease = 1 - Math.exp(-dt / 95);
    x += (targetX - x) * ease; y += (targetY - y) * ease;
    const idle = Math.abs(x - targetX) + Math.abs(y - targetY) < .35;
    if (idle) { x = targetX; y = targetY; }
    light.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) translate(-50%,-50%)';
    backdrop.classList.add('is-following');
    if (idle) { frame = 0; last = 0; }
    else frame = requestAnimationFrame(paint);
  }
  window.addEventListener('pointermove', e => {
    if (!motion.matches || (e.pointerType !== 'mouse' && e.pointerType !== 'pen') || document.querySelector('.studio-dialog[open]')) return;
    targetX = e.clientX; targetY = e.clientY;
    if (x === undefined) { x = targetX; y = targetY; }
    if (!frame) frame = requestAnimationFrame(paint);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', reset);
  window.addEventListener('blur', reset);
  motion.addEventListener('change', reset);
  document.addEventListener('studio:dialog-open', reset);
}

const platformBar = document.querySelector('.home-platforms .social-bar');
if (platformBar) {
  for (const target of [platformBar, ...platformBar.querySelectorAll('.social-link')]) {
    target.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' || event.pointerType === 'pen') target.classList.add('is-pointer-over');
    });
    const reset = () => target.classList.remove('is-pointer-over');
    target.addEventListener('pointerleave', reset);
    target.addEventListener('pointercancel', reset);
    window.addEventListener('blur', reset);
  }
  let touched = false;
  platformBar.addEventListener('pointerdown', event => { touched = event.pointerType === 'touch'; });
  platformBar.addEventListener('click', event => {
    if ((event.pointerType === 'touch' || (touched && event.detail > 0)) && !platformBar.classList.contains('is-revealed')) {
      event.preventDefault();
      platformBar.classList.add('is-revealed');
    }
    touched = false;
  });
  document.addEventListener('pointerdown', event => {
    if (!platformBar.contains(event.target)) platformBar.classList.remove('is-revealed');
  });
}
