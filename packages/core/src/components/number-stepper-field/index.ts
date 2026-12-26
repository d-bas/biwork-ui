import { cn } from '../../utils/index.js';

export type NumberStepperVariant = 'joined' | 'separated';

export function getNumberStepperClasses(extraClass?: string): string {
  return cn('bw-num-stepper', extraClass);
}
