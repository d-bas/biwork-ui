import type { Preview } from '@storybook/angular';
import './register-icons';

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'BiWork color theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
    direction: {
      description: 'Text direction (LTR / Hebrew RTL)',
      toolbar: {
        title: 'Dir',
        icon: 'transfer',
        items: [
          { value: 'ltr', title: 'LTR' },
          { value: 'rtl', title: 'RTL (עברית)' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
    direction: 'ltr',
  },
  decorators: [
    (storyFn, context) => {
      const theme = context.globals.theme === 'dark' ? 'dark' : 'light';
      const dir = context.globals.direction === 'rtl' ? 'rtl' : 'ltr';
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', theme);
        document.documentElement.setAttribute('dir', dir);
        document.documentElement.setAttribute('lang', dir === 'rtl' ? 'he' : 'en');
      }
      return storyFn();
    },
  ],
  parameters: {
    options: {
      storySort: {
        method: 'alphabetical',
        order: [
          'BiWork',
          'Foundations',
          'Actions',
          'Forms',
          'Fields',
          'Layout',
          'Navigation',
          'Overlays',
          'Data Display',
          'Tables & Scheduling',
          'Feedback',
          'Charts',
          '*',
        ],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: 'todo',
    },
  },
};

export default preview;
