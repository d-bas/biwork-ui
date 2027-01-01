import { cn } from '../../utils/index.js';

export interface InlineEditTextCommitOptions {
  originalValue: string;
  draftValue: string;
  trim?: boolean;
  allowEmpty?: boolean;
}

export function resolveInlineEditCommit(
  options: InlineEditTextCommitOptions,
): { shouldCommit: boolean; nextValue: string } {
  const { originalValue, draftValue, trim = true, allowEmpty = false } = options;
  const normalized = trim ? draftValue.trim() : draftValue;
  if (!allowEmpty && normalized === '') {
    return { shouldCommit: false, nextValue: originalValue };
  }
  if (normalized === originalValue) {
    return { shouldCommit: false, nextValue: originalValue };
  }
  return { shouldCommit: true, nextValue: normalized };
}

export function getInlineEditDisplayClasses(options: {
  isPlaceholder?: boolean;
  className?: string;
}): string {
  return cn(
    'bw-inline-edit__display',
    options.isPlaceholder && 'bw-inline-edit__display--placeholder',
    options.className,
  );
}

export function getInlineEditInputClasses(options: {
  hasError?: boolean;
  className?: string;
}): string {
  return cn(
    'bw-inline-edit__input',
    options.hasError && 'bw-inline-edit__input--error',
    options.className,
  );
}
