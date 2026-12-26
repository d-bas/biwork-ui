import { cn } from '../../utils/index.js';

export type ColorPickerView = 'swatches' | 'spectrum' | 'sliders';

export interface RgbColor {
  r: number; // 0..255
  g: number; // 0..255
  b: number; // 0..255
}

export interface HsvColor {
  h: number; // 0..360
  s: number; // 0..100
  v: number; // 0..100
}

/** Curated BiWork palette swatches (Primary, Success, Warning, Error, Neutral). */
export const BIWORK_COLOR_SWATCHES: ReadonlyArray<string> = [
  '#ebecff', '#abb1ff', '#8891ff', '#5561ff', '#3241ff', '#232eb3', '#1f289c',
  '#edf7ee', '#b6deb7', '#97d19a', '#6abd6e', '#4caf50', '#357a38', '#2e6b31',
  '#fff9e6', '#ffe699', '#ffdb6f', '#ffcc31', '#ffc107', '#b38705', '#9c7604',
  '#feeceb', '#fab2ad', '#f9928a', '#f66358', '#f44336', '#ab2f26', '#952921',
  '#eff2f3', '#becacf', '#a3b4bc', '#7b939f', '#607d8b', '#435861', '#3b4c55',
];

export function getColorPickerClasses(extraClass?: string): string {
  return cn('bw-color-picker', extraClass);
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function toHex2(n: number): string {
  return clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
}

export function isValidHex(input: string): boolean {
  return /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(input.trim());
}

export function normalizeHex(input: string, fallback = '#3241ff'): string {
  const clean = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return `#${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`.toLowerCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean) || /^[0-9a-fA-F]{8}$/.test(clean)) {
    return `#${clean.toLowerCase()}`;
  }
  return fallback;
}

export function hexToRgba(hex: string): RgbColor & { a: number } {
  const norm = normalizeHex(hex).slice(1);
  const r = parseInt(norm.slice(0, 2), 16);
  const g = parseInt(norm.slice(2, 4), 16);
  const b = parseInt(norm.slice(4, 6), 16);
  const a = norm.length === 8 ? Math.round((parseInt(norm.slice(6, 8), 16) / 255) * 100) / 100 : 1;
  return { r, g, b, a };
}

export function rgbaToHex(r: number, g: number, b: number, a = 1, includeAlpha = false): string {
  const base = `#${toHex2(r)}${toHex2(g)}${toHex2(b)}`;
  if (!includeAlpha || a >= 1) return base;
  return `${base}${toHex2(a * 255)}`;
}

export function rgbToHsv(r: number, g: number, b: number): HsvColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : (d / max) * 100;
  const v = max * 100;
  return { h: Math.round(h), s: Math.round(s), v: Math.round(v) };
}

export function hsvToRgb(h: number, s: number, v: number): RgbColor {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const vn = clamp(v, 0, 100) / 100;
  const c = vn * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = vn - c;

  let rn = 0;
  let gn = 0;
  let bn = 0;
  if (hn < 60) [rn, gn, bn] = [c, x, 0];
  else if (hn < 120) [rn, gn, bn] = [x, c, 0];
  else if (hn < 180) [rn, gn, bn] = [0, c, x];
  else if (hn < 240) [rn, gn, bn] = [0, x, c];
  else if (hn < 300) [rn, gn, bn] = [x, 0, c];
  else [rn, gn, bn] = [c, 0, x];

  return {
    r: Math.round((rn + m) * 255),
    g: Math.round((gn + m) * 255),
    b: Math.round((bn + m) * 255),
  };
}
