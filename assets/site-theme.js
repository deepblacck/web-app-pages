(() => {
  'use strict';
  const root = document.documentElement;
  const key = 'site-theme';
  let theme = 'dark';
  try { if (localStorage.getItem(key) === 'light') theme = 'light'; } catch {}
  const apply = () => {
    root.dataset.theme = theme;
    for (const button of document.querySelectorAll('[data-theme-switch]')) {
      button.setAttribute('aria-pressed', String(theme === 'light'));
    }
  };
  apply();
  window.addEventListener('pageshow', () => {
    try {
      const saved = localStorage.getItem(key);
      if (saved === 'light' || saved === 'dark') theme = saved;
    } catch {}
    apply();
  });
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    document.querySelectorAll('[data-theme-switch]').forEach(button => {
      button.addEventListener('click', async () => {
        if (root.hasAttribute('data-theme-wipe')) return;
        const next = theme === 'light' ? 'dark' : 'light';
        const commit = () => {
          theme = next;
          try { localStorage.setItem(key, theme); } catch {}
          apply();
        };
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
          commit();
          return;
        }
        if (!document.startViewTransition || !CSS.registerProperty || document.visibilityState !== 'visible') {
          root.classList.add('theme-changing');
          commit();
          return;
        }
        // Snapshot the old page; the new page is revealed through a feathered diagonal mask.
        root.classList.remove('theme-changing', 'theme-icon-play');
        root.dataset.themeWipe = next;
        try {
          await document.startViewTransition(commit).finished;
        } catch {
          if (theme !== next) commit();
        } finally {
          delete root.dataset.themeWipe;
          root.classList.add('theme-icon-play');
        }
      });
    });
  });
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    theme = event.newValue === 'light' ? 'light' : 'dark';
    apply();
  });
})();
