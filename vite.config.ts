import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8'));

export default defineConfig({
  base: './',
  server: { port: 3000, host: '0.0.0.0' },
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    // GITHUB_RUN_NUMBER naik otomatis di setiap build GitHub Actions
    __BUILD_NUMBER__: JSON.stringify(process.env.GITHUB_RUN_NUMBER || 'lokal'),
    __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
  },
});
