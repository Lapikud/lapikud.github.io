// ADD PAGES HERE TO REGISTER ROUTES
// examples: '/page', '/page/:id'

const loadHome = () => import('./Home.vue');
const loadStudent = () => import('./Student.vue');
const loadHelpdesk = () => import('./Helpdesk.vue');
const loadOurWork = () => import('./OurWork.vue');
const loadAboutUs = () => import('./AboutUs.vue');
const loadPohikiri = () => import('./Pohikiri.vue');
const loadAjalugu = () => import('./Ajalugu.vue');
const loadManagment = () => import('./Managment.vue');
const loadStriim = () => import('./Striim.vue');
const loadCalendar = () => import('./Calendar.vue');
const loadLiikmed = () => import('./Liikmed.vue');
const loadNotFound = () => import('./NotFound.vue');

// Redirect addresses from the old site (and its .html versions) to their new pages.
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
  '/contact': '/',
  '/kontakt': '/',
  '/members': '/liikmed',
  '/mentors': '/tudengile',
  '/join': '/tudengile',
  '/liitu': '/tudengile',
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
  '/lapikutest': loadAboutUs,
  '/pohikiri': loadPohikiri,
  '/ajalugu': loadAjalugu,
  '/liikmed': loadLiikmed,
  '/juhatus': loadManagment,
  '/striim': loadStriim,
  '/kalender': loadCalendar,
}

// Rendered for any path not listed in routes
export const notFound = loadNotFound;
