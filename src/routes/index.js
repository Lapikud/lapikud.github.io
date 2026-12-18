// ADD PAGES HERE TO REGISTER ROUTES
// examples: '/page', '/page/:id'

// Import from the files directly: lib/index.js imports the router, which imports this file
import { preloadYaml } from '../lib/yaml.js';

// Load a page's data together with its component. The page mounts only once
// both are ready, so its content renders in one go instead of shifting the layout.
const withData = (load, { yaml = [] } = {}) => async () => {
  const [module] = await Promise.all([load(), ...yaml.map(preloadYaml)]);
  return module;
};

const loadHome = withData(() => import('./Home.vue'), { yaml: ['/_data/partners.yml'] });
const loadStudent = () => import('./Student.vue');
const loadHelpdesk = withData(() => import('./Helpdesk.vue'), { yaml: ['/_data/hinnakiri.yml'] });
const loadOurWork = withData(() => import('./OurWork.vue'), { yaml: ['/_data/ourwork.yml'] });
const loadPohikiri = withData(() => import('./Pohikiri.vue'), { yaml: ['/_data/pohikiri.yml'] });
const loadAjalugu = withData(() => import('./Ajalugu.vue'), { yaml: ['/_data/past_management.yml'] });
const loadManagment = withData(() => import('./Managment.vue'), { yaml: ['/_data/management.yml'] });
const loadStriim = () => import('./Striim.vue');
const loadCalendar = () => import('./Calendar.vue');
const loadLiikmed = withData(() => import('./Liikmed.vue'), { yaml: ['/_data/members.yml'] });
const loadNotFound = () => import('./NotFound.vue');

// Redirect addresses from the old site (and its .html versions) to their new pages.
// A target may name a section, e.g. '/#kontakt' opens the page and scrolls to it.
// They are not in routes on purpose: they get no .html file and stay out of
// sitemap.xml, so GitHub Pages answers them with 404.html and search engines
// drop them, while visitors still end up on the right page.
export const redirects = {
  '/index': '/',
  '/student': '/tudengile',
  '/ourwork': '/meietood',
  '/ettevottele': '/meietood',
  '/aboutus': '/ajalugu',
  '/statute': '/pohikiri',
  '/history': '/ajalugu',
  '/contact': '/#kontakt',
  '/kontakt': '/#kontakt',
  '/members': '/liikmed',
  '/mentors': '/tudengile',
  '/join': '/tudengile#liitu',
  '/liitu': '/tudengile#liitu',
  '/blog': '/',
  '/striim_front': '/striim',
  '/management': '/juhatus',
  '/calendar': '/kalender',
};

export const routes = {
  '/': loadHome,
  '/tudengile': loadStudent,
  '/helpdesk': loadHelpdesk,
  '/meietood': loadOurWork,
  '/pohikiri': loadPohikiri,
  '/ajalugu': loadAjalugu,
  '/liikmed': loadLiikmed,
  '/juhatus': loadManagment,
  '/striim': loadStriim,
  '/kalender': loadCalendar,
}

// Rendered for any path not listed in routes
export const notFound = loadNotFound;
