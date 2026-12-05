import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/** Dev port 4200 matches the backend's default CORS_ORIGINS (http://localhost:4200). */
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { port: 4200, strictPort: true },
  test: { environment: 'jsdom', include: ['src/tests/**/*.test.{ts,tsx}'] },
});
