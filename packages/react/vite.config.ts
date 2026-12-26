import fs from 'node:fs';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const componentsDir = resolve(import.meta.dirname, 'src/components');
const entries: Record<string, string> = {
  index: resolve(import.meta.dirname, 'src/index.ts'),
};

for (const ent of fs.readdirSync(componentsDir, { withFileTypes: true })) {
  if (!ent.isDirectory()) continue;
  const entryPath = resolve(componentsDir, ent.name, 'index.ts');
  if (fs.existsSync(entryPath)) {
    entries[`${ent.name}/index`] = entryPath;
  }
}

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
      entry: entries,
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rolldownOptions: {
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        /^@tabler\/icons-react/,
        '@biwork/core',
        /^@biwork\/core\//,
        '@biwork/tokens',
      ],
    },
  },
});
