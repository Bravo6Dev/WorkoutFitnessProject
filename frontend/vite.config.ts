import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Lets the browser fetch the Latin font with the page instead of after the script and styles have run. */
function preloadLatinFont(): Plugin {
  return {
    name: 'preload-latin-font',
    transformIndexHtml: {
      order: 'post',
      handler(_, { bundle }) {
        const font = Object.keys(bundle ?? {}).find((file) => /inter-latin-wght-normal-.*\.woff2$/.test(file));
        return font ? [{ tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${font}`, crossorigin: '' }, injectTo: 'head' }] : [];
      },
    },
  };
}

export default defineConfig({ plugins: [react(), preloadLatinFont()] });
