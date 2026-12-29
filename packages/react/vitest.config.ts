import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@biwork/core': resolve(import.meta.dirname, '../core/src/index.ts'),
      '@biwork/tokens': resolve(import.meta.dirname, '../tokens/src/index.ts'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: [resolve(import.meta.dirname, './src/test/setup.ts')],
  },
});
