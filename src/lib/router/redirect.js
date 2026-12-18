import { redirects } from '../../routes';

/**
 * Work out which page an address shows. '/juhatus/' and '/juhatus.html' become
 * '/juhatus', and old addresses follow their redirect, which may name a section
 * (e.g. '/#kontakt').
 * @param {string} pathname
 * @returns {{ path: string, hash: string }} the page path and the section's '#id' ('' if none)
 */
export function resolveRedirect(pathname) {
  const trimmed = pathname.length > 1 ? pathname.replace(/\/+$/, '').replace(/\.html$/, '') || '/' : pathname;
  const [path, section] = (redirects[trimmed] || trimmed).split('#');
  return { path: path || '/', hash: section ? `#${section}` : '' };
}

const SETTLE_MS = 3000;
const CHECK_MS = 100;
const USER_INPUT = ['wheel', 'touchstart', 'keydown', 'mousedown'];

/**
 * Scroll to the element a '#id' names and keep it there while the page settles:
 * text, data and images that load after the first render push sections down.
 * Stops after a few seconds, or as soon as the visitor scrolls on their own.
 * @param {string} hash
 */
export function scrollToHash(hash) {
  if (!hash || hash === '#') return;
  const id = decodeURIComponent(hash.slice(1));
  const start = Date.now();
  let settledTop = null;
  let timer;

  const stop = () => {
    clearTimeout(timer);
    USER_INPUT.forEach((type) => window.removeEventListener(type, stop));
  };
  USER_INPUT.forEach((type) => window.addEventListener(type, stop, { passive: true }));

  const check = () => {
    const target = document.getElementById(id);
    if (target) {
      const top = target.getBoundingClientRect().top;
      if (settledTop === null || Math.abs(top - settledTop) > 2) {
        // 'instant': the site's smooth scrolling would still be moving when we measure
        target.scrollIntoView({ behavior: 'instant' });
        settledTop = target.getBoundingClientRect().top;
      }
    }
    if (Date.now() - start < SETTLE_MS) timer = setTimeout(check, CHECK_MS);
    else stop();
  };
  check();
}
