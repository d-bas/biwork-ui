/**
 * @biwork/tokens
 * Design tokens metadata and primitive color palette constants.
 */
export const BIWORK_TOKENS_VERSION = '0.0.0';

export const BIWORK_PALETTE = {
  primary: {
    50: '#ebecff',
    75: '#abb1ff',
    100: '#8891ff',
    200: '#5561ff',
    300: '#3241ff',
    400: '#232eb3',
    500: '#1f289c',
  },
  success: {
    50: '#edf7ee',
    75: '#b6deb7',
    100: '#97d19a',
    200: '#6abd6e',
    300: '#4caf50',
    400: '#357a38',
    500: '#2e6b31',
  },
  warning: {
    50: '#fff9e6',
    75: '#ffe699',
    100: '#ffdb6f',
    200: '#ffcc31',
    300: '#ffc107',
    400: '#b38705',
    500: '#9c7604',
  },
  error: {
    50: '#feeceb',
    75: '#fab2ad',
    100: '#f9928a',
    200: '#f66358',
    300: '#f44336',
    400: '#ab2f26',
    500: '#952921',
  },
  neutral: {
    50: '#eff2f3',
    75: '#becacf',
    100: '#a3b4bc',
    200: '#7b939f',
    300: '#607d8b',
    400: '#435861',
    500: '#3b4c55',
  },
} as const;

export type BiWorkPaletteName = keyof typeof BIWORK_PALETTE;
export type BiWorkColorShade = keyof (typeof BIWORK_PALETTE)['primary'];
