/**
 * Plain module (no 'use client') so the root layout — a Server Component —
 * can inline this without pulling the provider into the server graph.
 */
export const THEME_STORAGE_KEY = 'cairn.theme';

/** Applies the stored palette before first paint, so there is no flash. */
export const themeBootScript = `
(function(){
  try {
    var t = localStorage.getItem('${THEME_STORAGE_KEY}');
    if (t !== 'dark' && t !== 'light') {
      t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', t);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();
`;
