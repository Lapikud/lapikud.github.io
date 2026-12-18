import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import Icons from 'unplugin-icons/vite'
import tailwindcss from '@tailwindcss/vite';
import staticRoutes from './scripts/static-routes.js';
import { copyFileSync } from 'node:fs';
import { readdir, rm } from 'node:fs/promises';
import path, { resolve } from 'node:path';

// public/assets/*/original holds the source images that scripts/optimise-images.js
// turns into optimised/. The site only uses optimised/, so don't deploy the originals.
function dropOriginalImages() {
  let outDir;
  return {
    name: 'drop-original-images',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      const assetsDir = path.join(outDir, 'assets');
      const entries = await readdir(assetsDir, { withFileTypes: true });
      await Promise.all(
        entries
          .filter((entry) => entry.isDirectory())
          .map((entry) => rm(path.join(assetsDir, entry.name, 'original'), { recursive: true, force: true })),
      );
    },
  };
}

// GitHub Pages serves 404.html for unknown paths. Making it a copy of the
// built index.html lets deep links (and real 404s) boot the SPA directly.
const spaFallback = () => ({
  name: 'spa-404-fallback',
  apply: 'build',
  writeBundle(options) {
    const outDir = options.dir || resolve('dist');
    copyFileSync(resolve(outDir, 'index.html'), resolve(outDir, '404.html'));
  },
});

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    vue(),
    Icons({ compiler: 'vue3' }),
    dropOriginalImages(),
    staticRoutes(),
    spaFallback(),
  ],
  base: '/',
  server: {
    historyApiFallback: true,
  }
})
