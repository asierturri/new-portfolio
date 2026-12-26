import { defineConfig } from 'astro/config';

export default defineConfig({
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
