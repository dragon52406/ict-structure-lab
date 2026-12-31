import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Relative base + HashRouter: the built site can be served from any sub-path
// on a static host without rewrite rules.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 900,
  },
});
