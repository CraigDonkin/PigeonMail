import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const upstream = process.env.API_UPSTREAM || 'http://localhost:4002';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3002,
    proxy: { '/api': { target: upstream, changeOrigin: true } },
  },
});
