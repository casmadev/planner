import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@casmadev/planner/styles.css': path.resolve(
        __dirname,
        '../../src/styles/casmaplanner.css',
      ),
      '@casmadev/planner/locales': path.resolve(
        __dirname,
        '../../src/locales/index.ts',
      ),
      '@casmadev/planner': path.resolve(__dirname, '../../src/index.ts'),
    },
  },
  server: {
    port: 5173,
  },
});
