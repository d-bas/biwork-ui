import type { BiWorkSize } from '../../types/index.js';
import { cn } from '../../utils/index.js';

export type InputFieldType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'search'
  | 'url'
  | 'tel';

export interface InputFieldBaseProps {
  size?: BiWorkSize;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  fullWidth?: boolean;
}

export interface InputFieldIds {
  inputId: string;
  helperId: string;
  errorId: string;
  describedBy?: string;
}

export function getInputFieldClasses(extraClass?: string): string {
  return cn('bw-input-field', extraClass);
}

export function getInputControlClasses(extraClass?: string): string {
  return cn('bw-input-control', extraClass);
}

export function getInputFieldDescribedBy(
  baseId: string,
  options: { hasHelper?: boolean; hasError?: boolean },
): InputFieldIds {
  const helperId = `${baseId}-helper`;
  const errorId = `${baseId}-error`;
  const parts: string[] = [];

  if (options.hasError) {
    parts.push(errorId);
  } else if (options.hasHelper) {
    parts.push(helperId);
  }

  return {
    inputId: baseId,
    helperId,
    errorId,
    describedBy: parts.length > 0 ? parts.join(' ') : undefined,
  };
}
