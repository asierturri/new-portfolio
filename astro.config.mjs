import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://asierturri.github.io',
  base: process.env.PAGES_BASE_PATH || '/',
  output: 'static',
  vite: {
    build: {
      rolldownOptions: {
        output: {
          // Keep the large, stable Three.js modules cached across lobby edits.
          codeSplitting: {
            groups: [
              { name: 'three-core', test: /three\.core\.js$/, priority: 2 },
              { name: 'three-renderer', test: /three\.module\.js$/ },
            ],
          },
        },
      },
    },
  },
});
