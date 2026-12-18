import { navigate } from './router.js';

/**
 * Whether a click is a plain left click with no modifier keys, i.e. one the app may route itself.
 * Ctrl/Cmd/Shift/Alt and middle clicks belong to the browser (new tab, new window, download).
 * @param {MouseEvent} event
 */
export function isPlainLeftClick(event) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/**
 * Click handler for internal <a href> links: route a plain left click in the app without a
 * full reload, and leave every other click to the browser so "open in new tab" keeps working.
 * @param {MouseEvent} event
 * @param {string} href - Internal path or #hash
 * @returns {boolean} true when the click was routed in the app
 */
export function followLink(event, href) {
  if (event.defaultPrevented || !isPlainLeftClick(event)) return false;
  event.preventDefault();
  navigate(href);
  return true;
}
