import { cn } from '../../utils/index.js';

export type ElementsGroupOrientation = 'horizontal' | 'vertical';

export interface ElementsGroupBaseProps {
  orientation?: ElementsGroupOrientation;
  fullWidth?: boolean;
}

export function getElementsGroupClasses(extraClass?: string): string {
  return cn('bw-elements-group', extraClass);
}

export function getElementsGroupDataAttributes(props: ElementsGroupBaseProps) {
  return {
    'data-orientation': props.orientation ?? 'horizontal',
    'data-full-width': props.fullWidth ? 'true' : undefined,
  } as const;
}
