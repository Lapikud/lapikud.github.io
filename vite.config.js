import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import Icons from 'unplugin-icons/vite'
import tailwindcss from '@tailwindcss/vite';
import staticRoutes from './scripts/static-routes.js';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    vue(),
    Icons({ compiler: 'vue3' }),
    staticRoutes(),
  ],
  base: '/',
  server: {
    historyApiFallback: true,
  }
})
