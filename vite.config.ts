import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Optional settings for your computer, see .env.example. A variable that is already set wins.
if (existsSync('.env')) process.loadEnvFile('.env');

const service = process.env.BUGSTENCIL_API ?? 'https://localhost:7180';

// HTTPS is used when a local certificate was exported. See "Run it" in README.md.
const certificate = { cert: '.cert/localhost.pem', key: '.cert/localhost.key' };
const https =
  !process.env.BUGSTENCIL_HTTP && existsSync(certificate.cert) && existsSync(certificate.key)
    ? { cert: readFileSync(certificate.cert), key: readFileSync(certificate.key) }
    : undefined;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@contracts': fileURLToPath(new URL('./contracts', import.meta.url)),
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    https,
    // The service uses the .NET development certificate, which Node does not know.
    proxy: { '/api': { target: service, secure: false } },
  },
  preview: {
    // The same headers as the service, so the browser tests run under the same rules.
    headers: {
      'Content-Security-Policy': "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
    },
  },
  build: { sourcemap: false },
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/unit/setup.ts'],
    css: false,
    restoreMocks: true,
  },
});
