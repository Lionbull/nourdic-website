/// <reference types="vitest" />

import { defineConfig } from 'vite';
import type { PrerenderRoute } from 'nitropack';
import tailwindcss from '@tailwindcss/vite';
import analog from '@analogjs/platform';
import angular from '@analogjs/vite-plugin-angular';
import nitro from '@analogjs/vite-plugin-nitro';
import { contentPlugin } from './scripts/vite-plugin-content';

// https://vitejs.dev/config/
export default defineConfig(() => ({
  define: {
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  build: {
    target: ['es2020'],
  },
  resolve: {
    mainFields: ['module'],
  },
  plugins: [
    contentPlugin(),
    tailwindcss(),
    analog({
      static: true,
      prerender: {
        routes: ['/', '/en'],
        postRenderingHooks: [
          // When a page throws during prerendering, Analog still writes the app
          // shell with status 200 and an empty router outlet. Every page renders
          // a <main> landmark, so its absence marks the route as failed for
          // `failOnError` below.
          async (route: PrerenderRoute) => {
            const isHtml = route.fileName?.endsWith('.html');
            if (isHtml && !/<main[\s>]/.test(route.contents ?? '')) {
              route.error = new Error(
                `Prerendering ${route.route} produced an empty page; see the error logged above.`,
              );
            }
          },
        ],
      },
    }),
    angular(),
    nitro({
      prerender: { failOnError: true },
    }),
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['src/test-setup.ts'],
    include: ['src/**/*.spec.ts'],
    reporters: ['default'],
  },
}));
