import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import Icons from 'unplugin-icons/vite'
import tailwindcss from '@tailwindcss/vite';
import staticRoutes from './scripts/static-routes.js';
import { copyFileSync } from 'node:fs';
import { resolve } from 'node:path';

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
    staticRoutes(),
    spaFallback(),
  ],
  base: '/',
  server: {
    historyApiFallback: true,
  }
})
