import { cn } from '../../utils/index.js';

export type StepperOrientation = 'horizontal' | 'vertical';
export type StepStatus = 'pending' | 'active' | 'completed' | 'warning' | 'error';

export function getStepperClasses(extraClass?: string): string {
  return cn('bw-stepper', extraClass);
}

export function getStepClasses(extraClass?: string): string {
  return cn('bw-step', extraClass);
}

export function resolveStepStatus(
  index: number,
  activeStep: number,
  explicitStatus?: StepStatus,
): StepStatus {
  if (explicitStatus) return explicitStatus;
  if (index < activeStep) return 'completed';
  if (index === activeStep) return 'active';
  return 'pending';
}
