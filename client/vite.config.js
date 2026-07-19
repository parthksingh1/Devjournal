import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // `@/foo` → `src/foo`. Cleaner imports across deep folders.
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    // Handy in dev: hitting /api locally will hit the Express server without
    // needing to set CORS to `*`. Uses VITE_API_URL from .env when present.
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
