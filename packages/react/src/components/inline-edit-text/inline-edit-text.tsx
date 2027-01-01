import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import {
  getInlineEditDisplayClasses,
  getInlineEditInputClasses,
  resolveInlineEditCommit,
} from '@biwork/core';

export interface InlineEditTextProps {
  value: string;
  onCommit: (nextValue: string) => void | Promise<void>;
  placeholder?: string;
  readOnly?: boolean;
  disabled?: boolean;
  allowEmpty?: boolean;
  error?: string;
  className?: string;
  ariaLabel?: string;
}

export function InlineEditText({
  value,
  onCommit,
  placeholder = 'Click to edit',
  readOnly = false,
  disabled = false,
  allowEmpty = false,
  error,
  className,
  ariaLabel,
}: InlineEditTextProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!editing) {
      setDraft(value);
    }
  }, [value, editing]);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const commit = () => {
    const { shouldCommit, nextValue } = resolveInlineEditCommit({
      originalValue: value,
      draftValue: draft,
      allowEmpty,
    });
    setEditing(false);
    setDraft(nextValue);
    if (shouldCommit) {
      void onCommit(nextValue);
    }
  };

  const cancel = () => {
    setDraft(value);
    setEditing(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancel();
    }
  };

  if (editing && !readOnly && !disabled) {
    return (
      <span className="bw-inline-edit">
        <input
          ref={inputRef}
          type="text"
          className={getInlineEditInputClasses({ hasError: Boolean(error), className })}
          value={draft}
          aria-label={ariaLabel ?? placeholder}
          aria-invalid={Boolean(error)}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={handleKeyDown}
        />
        {error && <span className="bw-inline-edit__error">{error}</span>}
      </span>
    );
  }

  const isPlaceholder = !value;
  return (
    <span className="bw-inline-edit">
      <button
        type="button"
        disabled={readOnly || disabled}
        className={getInlineEditDisplayClasses({ isPlaceholder, className })}
        aria-label={ariaLabel}
        onClick={() => {
          if (!readOnly && !disabled) {
            setDraft(value);
            setEditing(true);
          }
        }}
      >
        <span>{value || placeholder}</span>
      </button>
      {error && <span className="bw-inline-edit__error">{error}</span>}
    </span>
  );
}
