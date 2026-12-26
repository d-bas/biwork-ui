import { resolve } from 'node:path';
import type { StorybookConfig } from '@storybook/react-vite';
import tailwindcss from '@tailwindcss/vite';

const config: StorybookConfig = {
  stories: [
    '../src/**/*.mdx',
    '../src/**/*.stories.@(ts|tsx)',
    '../../../packages/react/src/**/*.stories.@(ts|tsx)',
  ],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  async viteFinal(viteConfig) {
    viteConfig.plugins = [...(viteConfig.plugins ?? []), tailwindcss()];
    viteConfig.resolve = {
      ...viteConfig.resolve,
      alias: {
        ...(viteConfig.resolve?.alias ?? {}),
        '@biwork/tokens': resolve(import.meta.dirname, '../../../packages/tokens/src/index.ts'),
        '@biwork/core': resolve(import.meta.dirname, '../../../packages/core/src/index.ts'),
        '@biwork/react': resolve(import.meta.dirname, '../../../packages/react/src/index.ts'),
      },
    };
    return viteConfig;
  },
};

export default config;
