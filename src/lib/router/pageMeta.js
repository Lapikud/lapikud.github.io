import { metaFor } from '../../routes/seo.js';

function setTag(selector, create, attr, value) {
  let el = document.head.querySelector(selector);
  if (value == null) {
    el?.remove();
    return;
  }
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

const metaTag = (key, name) => () => {
  const el = document.createElement('meta');
  el.setAttribute(key, name);
  return el;
};

// Keep the tab title, description, canonical link and link preview tags in step
// with the page shown. The build already wrote them for the page first opened;
// this updates them when moving between pages without a reload.
export function applyPageMeta(path) {
  if (typeof document === 'undefined') return;
  const meta = metaFor(path);
  document.title = meta.title;
  setTag('meta[name="description"]', metaTag('name', 'description'), 'content', meta.description);
  setTag('meta[property="og:title"]', metaTag('property', 'og:title'), 'content', meta.title);
  setTag('meta[property="og:description"]', metaTag('property', 'og:description'), 'content', meta.description);
  setTag('meta[property="og:url"]', metaTag('property', 'og:url'), 'content', meta.url);
  setTag(
    'link[rel="canonical"]',
    () => {
      const el = document.createElement('link');
      el.rel = 'canonical';
      return el;
    },
    'href',
    meta.url,
  );
}
