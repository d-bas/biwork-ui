import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  buildSelectRows,
  findNextEnabledRowIndex,
  getInputControlClasses,
  getInputFieldClasses,
  getInputFieldDescribedBy,
  type BiWorkSize,
  type SelectOption,
  type SelectRow,
  type SelectSearchMode,
} from '@biwork/core';
import { Card } from '../card/index.js';
import { CloseButton } from '../close-button/index.js';
import { ListItem, ListStickyHeader } from '../list/index.js';
import { Overlay } from '../overlay/index.js';
import { Skeleton } from '../skeleton/index.js';
import { VirtualScroll } from '../virtual-scroll/index.js';

export interface AutocompleteFieldProps<T = string> {
  id?: string;
  name?: string;
  label?: ReactNode;
  optional?: boolean;
  optionalText?: string;
  required?: boolean;
  helperText?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  /** Suggestions list (flat or with `.group` labels). */
  options: ReadonlyArray<SelectOption<T>>;
  /** Controlled text value. */
  value?: string;
  /** Uncontrolled initial text value. */
  defaultValue?: string;
  /** Called whenever the input text changes (typing, selecting, or clearing). */
  onChange?: (value: string) => void;
  /** Called when an option is chosen from the dropdown. */
  onSelect?: (option: SelectOption<T>) => void;
  /** Minimum characters required before opening suggestions on input (default `1`). */
  minChars?: number;
  /** Opens dropdown on input focus when `value.length >= minChars` (default `true`). */
  openOnFocus?: boolean;
  /** Shows clear (`×`) button when value is non-empty (default `true`). */
  clearable?: boolean;
  /** `"client"` filters locally; `"remote"` triggers debounced `onSearch`. */
  searchMode?: SelectSearchMode;
  /** Debounce delay in ms for remote search (default `250`). */
  searchDebounce?: number;
  /** Called when search query changes. */
  onSearch?: (query: string) => void;
  /** Shows skeleton rows while remote results are loading. */
  loading?: boolean;
  /** Infinite / lazy loading forwarded to VirtualScroll. */
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
  itemHeight?: number;
  maxListHeight?: number;
  emptyText?: string;
  size?: BiWorkSize;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  fullWidth?: boolean;
  prefix?: ReactNode;
  className?: string;
}

export function AutocompleteField<T = string>({
  id,
  name,
  label,
  optional = false,
  optionalText = 'optional',
  required = false,
  helperText,
  error,
  placeholder = 'Start typing...',
  options,
  value,
  defaultValue = '',
  onChange,
  onSelect,
  minChars = 1,
  openOnFocus = true,
  clearable = true,
  searchMode = 'client',
  searchDebounce = 250,
  onSearch,
  loading = false,
  hasMore = false,
  loadingMore = false,
  onLoadMore,
  itemHeight = 34,
  maxListHeight = 240,
  emptyText = 'No matches found',
  size = 'md',
  invalid,
  disabled = false,
  readOnly = false,
  fullWidth = true,
  prefix,
  className,
}: AutocompleteFieldProps<T>) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const controlRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [internalValue, setInternalValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;
  const hasError = Boolean(error);
  const isInvalid = Boolean(invalid || hasError);

  const ids = getInputFieldDescribedBy(inputId, {
    hasHelper: Boolean(helperText),
    hasError,
  });

  const rows = useMemo(
    () => buildSelectRows(options, currentValue, searchMode),
    [options, currentValue, searchMode],
  );

  // Debounced remote search callback
  useEffect(() => {
    if (!onSearch) return;
    if (searchMode === 'client') {
      onSearch(currentValue);
      return;
    }
    if (!open && currentValue.length < minChars) return;
    const timer = window.setTimeout(() => {
      onSearch(currentValue);
    }, searchDebounce);
    return () => window.clearTimeout(timer);
  }, [currentValue, open, minChars, searchMode, searchDebounce, onSearch]);

  useEffect(() => {
    if (!open) {
      setHighlightedIndex(-1);
    }
  }, [open]);

  const setTextValue = (next: string) => {
    if (!isControlled) {
      setInternalValue(next);
    }
    onChange?.(next);
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value;
    setTextValue(next);
    if (!disabled && !readOnly) {
      setOpen(next.length >= minChars);
      setHighlightedIndex(-1);
    }
  };

  const handleFocus = () => {
    if (!disabled && !readOnly && openOnFocus && currentValue.length >= minChars) {
      setOpen(true);
    }
  };

  const handleSelectRow = (row: SelectRow<T>) => {
    if (row.kind !== 'option' || row.option.disabled) return;
    setTextValue(row.option.label);
    onSelect?.(row.option);
    setOpen(false);
    inputRef.current?.focus();
  };

  const handleClear = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (disabled || readOnly) return;
    setTextValue('');
    setOpen(minChars === 0 && openOnFocus);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (disabled || readOnly) return;

    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        setOpen(true);
        setHighlightedIndex(findNextEnabledRowIndex(rows, -1, 1));
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((idx) => findNextEnabledRowIndex(rows, idx, 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((idx) => findNextEnabledRowIndex(rows, idx, -1));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setHighlightedIndex(findNextEnabledRowIndex(rows, -1, 1));
    } else if (event.key === 'End') {
      event.preventDefault();
      setHighlightedIndex(findNextEnabledRowIndex(rows, 0, -1));
    } else if (event.key === 'Enter' && highlightedIndex >= 0 && rows[highlightedIndex]) {
      event.preventDefault();
      handleSelectRow(rows[highlightedIndex]);
    }
  };

  return (
    <div
      className={getInputFieldClasses(className)}
      data-size={size}
      data-full-width={fullWidth ? 'true' : undefined}
    >
      {label != null && label !== false && (
        <div className="bw-input-field__label-row">
          <label className="bw-input-field__label" htmlFor={ids.inputId}>
            {label}
          </label>
          {required && (
            <span className="bw-input-field__required" aria-hidden="true">
              *
            </span>
          )}
          {optional && !required && (
            <span className="bw-input-field__optional">{optionalText}</span>
          )}
        </div>
      )}

      <div
        ref={controlRef}
        className={getInputControlClasses()}
        data-invalid={isInvalid ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        data-readonly={readOnly ? 'true' : undefined}
        data-open={open ? 'true' : undefined}
      >
        {prefix != null && prefix !== false && (
          <span className="bw-input-field__prefix">{prefix}</span>
        )}

        <input
          ref={inputRef}
          id={ids.inputId}
          name={name}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-invalid={isInvalid || undefined}
          aria-describedby={ids.describedBy}
          placeholder={placeholder}
          value={currentValue}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          className="bw-input-field__input"
          onChange={handleInputChange}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
        />

        {clearable && currentValue && !disabled && !readOnly && (
          <CloseButton
            size="sm"
            label="Clear input"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleClear}
          />
        )}
      </div>

      {hasError ? (
        <p id={ids.errorId} className="bw-input-field__error" role="alert">
          {error}
        </p>
      ) : (
        helperText != null &&
        helperText !== false && (
          <p id={ids.helperId} className="bw-input-field__helper">
            {helperText}
          </p>
        )
      )}

      <Overlay
        open={open}
        onOpenChange={setOpen}
        anchor={controlRef}
        placement="bottom-start"
        offset={4}
        matchAnchorWidth
        layer="dropdown"
        backdrop="none"
        restoreFocus={false}
      >
        <div className="bw-select-dropdown">
          <Card variant="dropdown" padding="none">
            {loading ? (
              <div className="bw-select-dropdown__skeleton">
                <Skeleton variant="text" lines={4} />
              </div>
            ) : (
              <VirtualScroll
                items={rows}
                itemHeight={itemHeight}
                height={Math.min(maxListHeight, Math.max(itemHeight * 2, rows.length * itemHeight))}
                hasMore={hasMore}
                loading={loadingMore}
                onLoadMore={onLoadMore}
                getItemKey={(row) => row.key}
                emptyContent={<div className="bw-select-dropdown__empty">{emptyText}</div>}
                renderItem={(row, index) => {
                  if (row.kind === 'group') {
                    return <ListStickyHeader fill>{row.label}</ListStickyHeader>;
                  }
                  const isSelected = row.option.label === currentValue;
                  const isHighlighted = index === highlightedIndex;
                  return (
                    <ListItem
                      role="option"
                      tabIndex={-1}
                      aria-selected={isSelected}
                      clickable
                      fill
                      selected={isSelected}
                      highlighted={isHighlighted}
                      disabled={row.option.disabled}
                      title={row.option.label}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setHighlightedIndex(index)}
                      onClick={() => handleSelectRow(row)}
                      end={
                        isSelected ? (
                          <span className="bw-select-dropdown__check" aria-hidden="true">
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path
                                d="m5 12 5 5L20 7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </span>
                        ) : undefined
                      }
                    />
                  );
                }}
              />
            )}
          </Card>
        </div>
      </Overlay>
    </div>
  );
}
