(() => {
  'use strict';
  const root = document.documentElement;
  const key = 'site-theme';
  const filePreview = location.protocol === 'file:';
  const fileChoice = () => filePreview && new URLSearchParams(location.search).get('theme');
  let theme = 'dark';
  try { if (localStorage.getItem(key) === 'light') theme = 'light'; } catch {}
  if (['light', 'dark'].includes(fileChoice())) theme = fileChoice();
  const apply = () => {
    root.dataset.theme = theme;
    for (const button of document.querySelectorAll('[data-theme-switch]')) {
      button.setAttribute('aria-pressed', String(theme === 'light'));
    }
  };
  apply();
  window.addEventListener('pageshow', () => {
    try {
      const saved = fileChoice() || localStorage.getItem(key);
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
      