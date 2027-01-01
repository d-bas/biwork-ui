import { cn } from '../../utils/index.js';

export type AppLayoutMaxWidth = 'full' | 'xl' | 'lg' | 'md';
export type AppLayoutContentTone = 'surface' | 'subtle';
export type AppLayoutFooterAlign = 'center' | 'start' | 'between';

export interface AppLayoutFooterLink {
  label: string;
  href: string;
  external?: boolean;
}

export function getAppLayoutClasses(extraClass?: string): string {
  return cn('bw-app-layout', extraClass);
}

export function getPageHeaderClasses(extraClass?: string): string {
  return cn('bw-page-header', extraClass);
}
