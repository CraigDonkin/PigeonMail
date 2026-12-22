import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const upstream = process.env.API_UPSTREAM || 'http://localhost:4001';

// The dev server proxies /api to public-api so the browser can use same-origin requests.
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3001,
    proxy: {
      '/api': { target: upstream, changeOrigin: true },
    },
  },
});
