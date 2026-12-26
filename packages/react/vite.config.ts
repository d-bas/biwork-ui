import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  root: import.meta.dirname,
  plugins: [react()],
  resolve: {
    alias: {
      '@biwork/core': resolve(import.meta.dirname, '../core/src/index.ts'),
      '@biwork/tokens': resolve(import.meta.dirname, '../tokens/src/index.ts'),
    },
  },
  build: {
    outDir: resolve(import.meta.dirname, '../../dist/packages/react'),
    emptyOutDir: true,
    sourcemap: true,
    lib: {
      entry: resolve(import.meta.dirname, 'src/index.ts'),
      formats: ['es'],
      fileName: () => 'index.js',
    },
    rolldownOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', '@biwork/core', '@biwork/tokens'],
    },
  },
});
