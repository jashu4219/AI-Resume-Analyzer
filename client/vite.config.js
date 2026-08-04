import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    /**
     * Proxying `/api` in dev means the browser only ever talks to one origin,
     * so local development never hits CORS and the client needs no API base URL.
     * In production, VITE_API_URL points at the deployed API.
     */
    proxy: {
      '/api': {
        // 5001, not 5000 — macOS AirPlay Receiver squats on 5000.
        target: 'http://localhost:5001',
        changeOrigin: true,
      },
    },
  },
});
