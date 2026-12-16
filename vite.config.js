import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import Icons from 'unplugin-icons/vite'
import tailwindcss from '@tailwindcss/vite';
import { readdir, rm } from 'node:fs/promises';
import path from 'node:path';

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

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    vue(),
    Icons({ compiler: 'vue3' }),
    dropOriginalImages(),
  ],
  base: '/',
  server: {
    historyApiFallback: true,
  }
})
