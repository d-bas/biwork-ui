import { cn } from '../../utils/index.js';

export type TimelineTone = 'neutral' | 'primary' | 'success' | 'warning' | 'error';
export type TimelineMarkerVariant = 'outline' | 'soft' | 'solid';
export type TimelineDensity = 'compact' | 'normal' | 'comfortable';
export type TimelineConnector = 'solid' | 'dashed';

export function getTimelineClasses(extraClass?: string): string {
  return cn('bw-timeline', extraClass);
}

export function getTimelineItemClasses(extraClass?: string): string {
  return cn('bw-timeline-item', extraClass);
}
