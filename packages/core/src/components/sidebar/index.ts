import { cn } from '../../utils/index.js';

export type SideBarSide = 'left' | 'right';
export type SideBarVariant = 'surface' | 'subtle' | 'floating' | 'bordered';
export type SideBarHoverMode = 'overlay' | 'push';

export function getSideBarShellClasses(extraClass?: string): string {
  return cn('bw-sidebar-shell', extraClass);
}

export function getSideBarLayoutClasses(extraClass?: string): string {
  return cn('bw-sidebar-layout', extraClass);
}

export function clampSideBarWidth(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}
