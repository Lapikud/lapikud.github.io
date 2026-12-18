// Search engine and link preview info for each page.
// The build writes it into every page's .html file (scripts/static-routes.js),
// and the router keeps the tab title and these tags in step while browsing.
// Plain data only: this file is also imported by the build.

export const SITE_URL = 'https://www.lapikud.ee';
export const SITE_NAME = 'Lapikud';
export const SHARE_IMAGE = '/assets/og-image.jpg';

const DEFAULT_DESCRIPTION =
  'MTÜ Lapikud on Tallinna Tehnikaülikooli tarkvaraarendusklubi, mis ühendab endisi ja praegusi IT-huvilisi tudengeid.';

export const pageMeta = {
  '/': {
    title: 'Lapikud – TalTechi tarkvaraarendusklubi',
    description: DEFAULT_DESCRIPTION,
  },
  '/tudengile': {
    title: 'Tudengile',
    description:
      'IT-huviline tudeng? Lapikutes saad osaleda päris projektides, omandada töökogemust ja leida toetava seltskonna.',
  },
  '/helpdesk': {
    title: 'Helpdesk',
    description:
      'HELPDESK on Lapikute arvutiabiteenus tudengitele, õppejõududele ja kõigile huvilistele: arvutite diagnostika, remont, hooldus ja tarkvara seadistamine.',
  },
  '/meietood': {
    title: 'Meie tööd',
    description:
      'Valik projekte, mida Lapikute liikmed on teostanud, alates veebilehtedest kuni mobiilirakendusteni.',
  },
  '/pohikiri': {
    title: 'Põhikiri',
    description: 'MTÜ Lapikud põhikiri, millega peaksid kõik liikmed tutvuma.',
  },
  '/ajalugu': {
    title: 'Ajalugu',
    description:
      'MTÜ Lapikud loodi 2002. aastal. Loe, kuidas informaatikute sõpruskonnast sai TalTechi tarkvaraarendusklubi.',
  },
  '/liikmed': {
    title: 'Liikmed',
    description: 'Kõik, kes on ning kunagi olid Lapikute liikmed.',
  },
  '/juhatus': {
    title: 'Juhtkond',
    description: 'MTÜ Lapikud juhtkond: inimesed, kes vastutavad organisatsiooni toimimise eest.',
  },
  '/kalender': {
    title: 'Kalender',
    description: 'Lapikute tulevased üritused.',
  },
  '/striim': {
    title: 'Striim',
    description: 'Lapikute otseülekanne.',
  },
};

const notFoundMeta = {
  title: 'Lehte ei leitud',
  description: 'Otsitud lehte ei ole olemas või on see liigutatud teise kohta.',
};

// Full head info for a path; unknown paths get the 404 page's info and no canonical
export function metaFor(path) {
  const page = pageMeta[path];
  const { title, description } = page || notFoundMeta;
  return {
    title: path === '/' ? title : `${title} – ${SITE_NAME}`,
    description,
    url: page ? `${SITE_URL}${path === '/' ? '/' : path}` : null,
    image: `${SITE_URL}${SHARE_IMAGE}`,
  };
}

const escapeHtml = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The <head> tags for a path, as HTML. Used by the build.
export function headHtml(path) {
  const meta = metaFor(path);
  const tags = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    meta.url && `<link rel="canonical" href="${meta.url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:locale" content="et_EE" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    meta.url && `<meta property="og:url" content="${meta.url}" />`,
    `<meta property="og:image" content="${meta.image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ];
  return tags.filter(Boolean).join('\n    ');
}
