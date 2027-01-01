import { type ButtonHTMLAttributes, useCallback, useEffect, useRef, useState } from 'react';
import {
  copyTextToClipboard,
  type CopyButtonSize,
  type CopyButtonVariant,
  getCopyButtonClasses,
} from '@biwork/core';
import { Icon } from '../icon/index.js';

export interface CopyButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'onCopy'> {
  value: string;
  label?: string;
  copiedLabel?: string;
  timeout?: number;
  size?: CopyButtonSize;
  variant?: CopyButtonVariant;
  onCopied?: (value: string) => void;
}

export function CopyButton({
  value,
  label,
  copiedLabel = 'Copied',
  timeout = 2000,
  size = 'sm',
  variant = 'ghost',
  className,
  disabled,
  onClick,
  onCopied,
  'aria-label': ariaLabel,
  ...rest
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleClick = useCallback(
    async (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (e.defaultPrevented || disabled) return;
      const ok = await copyTextToClipboard(value);
      if (ok) {
        setCopied(true);
        onCopied?.(value);
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => setCopied(false), timeout);
      }
    },
    [disabled, onClick, onCopied, timeout, value],
  );

  const classes = getCopyButtonClasses({ size, variant, copied, className });
  const visibleLabel = copied ? copiedLabel : label;

  return (
    <button
      type="button"
      className={classes}
      disabled={disabled}
      aria-label={ariaLabel ?? (copied ? copiedLabel : label ?? 'Copy to clipboard')}
      onClick={(e) => void handleClick(e)}
      {...rest}
    >
      <Icon name={copied ? 'check' : 'copy'} size={size === 'xs' ? 14 : 16} />
      {visibleLabel && <span>{visibleLabel}</span>}
      <span className="bw-copy-button__sr" aria-live="polite">
        {copied ? copiedLabel : ''}
      </span>
    </button>
  );
}
