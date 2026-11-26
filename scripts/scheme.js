/*
 * Colour scheme (light / dark / auto) — lifted from the source's LightDarkSwitch script.
 * The stored mode lives in localStorage `theme`; `auto` follows prefers-color-scheme.
 * scripts.js applies it before the body gate opens (no flash); the header switch drives it.
 */

export const SCHEME_MODES = ['light', 'dark', 'auto'];

export function getSchemeMode() {
  try {
    return localStorage.getItem('theme') || 'auto';
  } catch (e) {
    return 'auto';
  }
}

export function applyScheme(mode = getSchemeMode()) {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const dark = mode === 'dark' || (mode === 'auto' && prefersDark);
  document.documentElement.classList.toggle('dark', dark);
  document.dispatchEvent(new CustomEvent('scheme-change', { detail: { mode } }));
}

export function setSchemeMode(mode) {
  try {
    localStorage.setItem('theme', mode);
  } catch (e) {
    // storage unavailable: apply for this view only
  }
  applyScheme(mode);
}
