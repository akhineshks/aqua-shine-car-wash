import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development, API calls to /api are forwarded to the Spring Boot backend
// so the browser never talks to the database and no CORS setup is needed.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
});
