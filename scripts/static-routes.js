import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * Vite plugin that runs after the build:
 * - copies index.html to <route>.html for every route, so GitHub Pages serves
 *   deep links like /tudengile with status 200 instead of the 404.html fallback
 * - gives each of those files (and 404.html) its own title, description,
 *   canonical link and link preview tags from src/routes/seo.js, so search
 *   engines and chat apps see them without running the page's JavaScript
 * - writes sitemap.xml with every route that robots.txt does not disallow
 */
export default function staticRoutes() {
  let outDir;

  return {
    name: 'static-routes',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      // Imported at build time; the route loaders are never called here.
      const routesUrl = pathToFileURL(resolve('src/routes/index.js')).href;
      const { routes } = await import(routesUrl);
      const { SITE_URL, headHtml } = await import(pathToFileURL(resolve('src/routes/seo.js')).href);
      const paths = Object.keys(routes).filter((path) => !path.includes(':'));

      const template = await readFile(join(outDir, 'index.html'), 'utf8');
      const titleTag = /<title>[^<]*<\/title>/;
      if (!titleTag.test(template)) throw new Error('static-routes: no <title> in index.html to put the page info in');
      const withHead = (path) => template.replace(titleTag, headHtml(path));

      for (const path of paths) {
        const file = path === '/' ? 'index.html' : `${path.slice(1)}.html`;
        await writeFile(join(outDir, file), withHead(path));
      }
      // Served for every unknown address, so it gets the "not found" info and no canonical
      await writeFile(join(outDir, '404.html'), withHead(null));

      const robots = await readFile(join(outDir, 'robots.txt'), 'utf8').catch(() => '');
      const disallowed = robots
        .split('\n')
        .map((line) => line.match(/^\s*Disallow:\s*(\S+)/i)?.[1])
        .filter(Boolean);

      const urls = paths
        .filter((path) => !disallowed.some((prefix) => path.startsWith(prefix)))
        .map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`);

      const sitemap = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...urls,
        '</urlset>',
        '',
      ].join('\n');

      await writeFile(join(outDir, 'sitemap.xml'), sitemap);
    },
  };
}
