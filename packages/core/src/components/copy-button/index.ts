import { cn } from '../../utils/index.js';

export type CopyButtonSize = 'xs' | 'sm' | 'md';
export type CopyButtonVariant = 'ghost' | 'subtle' | 'outline';

export function getCopyButtonClasses(options: {
  size?: CopyButtonSize;
  variant?: CopyButtonVariant;
  copied?: boolean;
  className?: string;
}): string {
  const { size = 'sm', variant = 'ghost', copied = false, className } = options;
  return cn(
    'bw-copy-button',
    `bw-copy-button--${size}`,
    variant !== 'ghost' && `bw-copy-button--${variant}`,
    copied && 'bw-copy-button--copied',
    className,
  );
}

export async function copyTextToClipboard(value: string): Promise<boolean> {
  if (!value) return false;
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fallback below
  }
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
