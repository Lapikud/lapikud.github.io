import { copyFile, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const SITE_URL = 'https://www.lapikud.ee';

/**
 * Vite plugin that runs after the build:
 * - copies index.html to <route>.html for every route, so GitHub Pages serves
 *   deep links like /tudengile with status 200 instead of the 404.html fallback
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
      const paths = Object.keys(routes).filter((path) => !path.includes(':'));

      const indexHtml = join(outDir, 'index.html');
      for (const path of paths) {
        if (path === '/') continue;
        await copyFile(indexHtml, join(outDir, `${path.slice(1)}.html`));
      }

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
