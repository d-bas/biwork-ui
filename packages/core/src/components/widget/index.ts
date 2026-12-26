import { cn } from '../../utils/index.js';

export type WidgetVariant = 'framed' | 'flat' | 'bordered';
export type WidgetPadding = 'none' | 'sm' | 'md' | 'lg';
export type WidgetMetricSize = 'sm' | 'md' | 'lg';
export type WidgetDeltaDirection = 'up' | 'down' | 'flat';
export type WidgetDeltaVariant = 'plain' | 'pill';

export function getWidgetClasses(extraClass?: string): string {
  return cn('bw-widget', extraClass);
}

export function getWidgetDeltaClasses(extraClass?: string): string {
  return cn('bw-widget-delta', extraClass);
}
