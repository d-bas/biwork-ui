import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  buildSelectRows,
  findNextEnabledRowIndex,
  getInputControlClasses,
  getInputFieldClasses,
  getInputFieldDescribedBy,
  resolveSelectLabels,
  type BiWorkSize,
  type SelectLabels,
  type SelectOption,
  type SelectRow,
  type SelectSearchMode,
} from '@biwork/core';
import { Card } from '../card/index.js';
import { Chip } from '../chip/index.js';
import { CloseButton } from '../close-button/index.js';
import { InputField } from '../input-field/index.js';
import { ListItem, ListStickyHeader } from '../list/index.js';
import { Overlay } from '../overlay/index.js';
import { Skeleton } from '../skeleton/index.js';
import { VirtualScroll } from '../virtual-scroll/index.js';
import type { ChipColor } from '@biwork/core';

export interface SelectFieldProps<T = string> {
  id?: string;
  name?: string;
  label?: ReactNode;
  optional?: boolean;
  optionalText?: string;
  required?: boolean;
  helperText?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  options: ReadonlyArray<SelectOption<T>>;
  /** Controlled selected value (single mode). */
  value?: T | null;
  /** Uncontrolled initial value (single mode). */
  defaultValue?: T | null;
  /** Called when value changes (or is cleared to `null`) in single mode. */
  onChange?: (value: T | null, option: SelectOption<T> | null) => void;
  /** Enables multi-select mode rendering selected options as `Chip` tags. */
  multiple?: boolean;
  /** Controlled selected values (multiple mode). */
  values?: ReadonlyArray<T>;
  /** Uncontrolled initial values (multiple mode). */
  defaultValues?: ReadonlyArray<T>;
  /** Called when selection changes in multiple mode. */
  onValuesChange?: (values: T[], options: SelectOption<T>[]) => void;
  /** Maximum visible chips before showing a `+N` overflow chip. */
  maxVisibleChips?: number;
  /** Allows the field height to grow vertically as selected chips wrap in multiple mode. */
  autoGrow?: boolean;
  /** Color of chips in multiple mode (default `"primary"`). */
  chipColor?: ChipColor;
  /** Closes dropdown after picking an option (defaults to `!multiple`). */
  closeOnSelect?: boolean;
  /** Shows clear button (`×`) when a value is selected. */
  clearable?: boolean;
  /** Enables search box inside the dropdown. */
  searchable?: boolean;
  /** `"client"` filters locally; `"remote"` emits `onSearch` for backend filtering. */
  searchMode?: SelectSearchMode;
  /** Search input placeholder. */
  searchPlaceholder?: string;
  /** Debounce delay in ms for remote search (default `250`). */
  searchDebounce?: number;
  /** Called when search query changes. */
  onSearch?: (query: string) => void;
  /** Shows loading skeleton rows while remote search/initial load runs. */
  loading?: boolean;
  /** Lazy/infinite loading support forwarded to VirtualScroll. */
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
  /** Fixed row height for VirtualScroll (default `34`). */
  itemHeight?: number;
  /** Dropdown list max height in px (default `240`). */
  maxListHeight?: number;
  /** Text shown when no options match. */
  emptyText?: string;
  /** Optional localized strings for placeholder, search, empty state, and aria labels. */
  labels?: SelectLabels;
  size?: BiWorkSize;
  invalid?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  prefix?: ReactNode;
  className?: string;
}

export function SelectField<T = string>({
  id,
  label,
  optional = false,
  optionalText = 'optional',
  required = false,
  helperText,
  error,
  placeholder,
  options,
  value,
  defaultValue = null,
  onChange,
  multiple = false,
  values,
  defaultValues = [],
  onValuesChange,
  maxVisibleChips,
  autoGrow = false,
  chipColor = 'primary',
  closeOnSelect,
  clearable = true,
  searchable = false,
  searchMode = 'client',
  searchPlaceholder,
  searchDebounce = 250,
  onSearch,
  loading = false,
  hasMore = false,
  loadingMore = false,
  onLoadMore,
  itemHeight = 34,
  maxListHeight = 240,
  emptyText,
  labels,
  size = 'md',
  invalid,
  disabled = false,
  fullWidth = true,
  prefix,
  className,
}: SelectFieldProps<T>) {
  const resolvedLabels = resolveSelectLabels(labels);
  const resolvedPlaceholder = placeholder ?? resolvedLabels.placeholder;
  const resolvedSearchPlaceholder = searchPlaceholder ?? resolvedLabels.searchPlaceholder;
  const resolvedEmptyText = emptyText ?? resolvedLabels.emptyText;
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const controlRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const pointerInDropdownRef = useRef(false);
  const blurCloseTimerRef = useRef<number | null>(null);
  const [internalValue, setInternalValue] = useState<T | null>(defaultValue);
  const [internalValues, setInternalValues] = useState<T[]>(() => [...defaultValues]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;
  const isValuesControlled = values !== undefined;
  const currentValues = useMemo<T[]>(
    () => (isValuesControlled ? [...values] : internalValues),
    [isValuesControlled, values, internalValues],
  );
  const shouldCloseOnSelect = closeOnSelect ?? !multiple;
  const hasError = Boolean(error);
  const isInvalid = Boolean(invalid || hasError);

  const ids = getInputFieldDescribedBy(inputId, {
    hasHelper: Boolean(helperText),
    hasError,
  });

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === currentValue) ?? null,
    [options, currentValue],
  );

  const selectedOptions = useMemo(() => {
    const byValue = new Map(options.map((opt) => [opt.value, opt]));
    return currentValues
      .map((val) => byValue.get(val))
      .filter((opt): opt is SelectOption<T> => opt !== undefined);
  }, [options, currentValues]);

  const visibleChips = useMemo(
    () =>
      maxVisibleChips !== undefined && selectedOptions.length > maxVisibleChips
        ? selectedOptions.slice(0, maxVisibleChips)
        : selectedOptions,
    [selectedOptions, maxVisibleChips],
  );
  const overflowChipCount = Math.max(0, selectedOptions.length - visibleChips.length);
  const hasSelection = multiple ? currentValues.length > 0 : selectedOption !== null;

  const rows = useMemo(
    () => buildSelectRows(options, query, searchMode),
    [options, query, searchMode],
  );

  // Debounced remote search callback
  useEffect(() => {
    if (!open || !searchable || !onSearch) return;
    if (searchMode === 'client') {
      onSearch(query);
      return;
    }
    const timer = window.setTimeout(() => {
      onSearch(query);
    }, searchDebounce);
    return () => window.clearTimeout(timer);
  }, [query, open, searchable, searchMode, searchDebounce, onSearch]);

  // Reset search/highlight when closing
  useEffect(() => {
    if (!open) {
      setHighlightedIndex(-1);
      if (query) setQuery('');
      if (blurCloseTimerRef.current !== null) {
        window.clearTimeout(blurCloseTimerRef.current);
        blurCloseTimerRef.current = null;
      }
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (blurCloseTimerRef.current !== null) {
        window.clearTimeout(blurCloseTimerRef.current);
      }
    };
  }, []);

  const isInsideSelect = (target: EventTarget | null): boolean => {
    if (!(target instanceof Node)) return false;
    return Boolean(controlRef.current?.contains(target) || dropdownRef.current?.contains(target));
  };

  const handleDropdownPointerDown = () => {
    pointerInDropdownRef.current = true;
    const reset = () => {
      pointerInDropdownRef.current = false;
      window.removeEventListener('pointerup', reset);
      window.removeEventListener('pointercancel', reset);
    };
    window.addEventListener('pointerup', reset, { once: true });
    window.addEventListener('pointercancel', reset, { once: true });
  };

  const handleFocusLeave = (event: FocusEvent<HTMLElement>) => {
    if (!open) return;
    if (blurCloseTimerRef.current !== null) {
      window.clearTimeout(blurCloseTimerRef.current);
      blurCloseTimerRef.current = null;
    }

    const next = event.relatedTarget;
    if (next && isInsideSelect(next)) return;
    if (next instanceof Node) {
      setOpen(false);
      return;
    }

    if (pointerInDropdownRef.current) return;
    blurCloseTimerRef.current = window.setTimeout(() => {
      blurCloseTimerRef.current = null;
      if (pointerInDropdownRef.current) return;
      if (isInsideSelect(document.activeElement)) return;
      setOpen(false);
    }, 0);
  };

  const handleOverlayOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen && document.activeElement instanceof HTMLElement && isInsideSelect(document.activeElement)) {
      document.activeElement.blur();
    }
  };

  const commitValue = (nextOption: SelectOption<T> | null) => {
    const nextValue = nextOption ? nextOption.value : null;
    if (!isControlled) {
      setInternalValue(nextValue);
    }
    onChange?.(nextValue, nextOption);
  };

  const commitValues = (nextValues: T[]) => {
    if (!isValuesControlled) {
      setInternalValues(nextValues);
    }
    const byValue = new Map(options.map((opt) => [opt.value, opt]));
    const nextOptions = nextValues
      .map((val) => byValue.get(val))
      .filter((opt): opt is SelectOption<T> => opt !== undefined);
    onValuesChange?.(nextValues, nextOptions);
  };

  const handleToggle = () => {
    if (disabled) return;
    setOpen((prev) => !prev);
  };

  const handleClear = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (disabled) return;
    if (multiple) {
      commitValues([]);
    } else {
      commitValue(null);
    }
    triggerRef.current?.focus();
  };

  const handleRemoveChip = (chipValue: T) => {
    if (disabled) return;
    commitValues(currentValues.filter((v) => v !== chipValue));
  };

  const handleSelectRow = (row: SelectRow<T>) => {
    if (row.kind !== 'option' || row.option.disabled) return;
    if (multiple) {
      const exists = currentValues.includes(row.option.value);
      const next = exists
        ? currentValues.filter((v) => v !== row.option.value)
        : [...currentValues, row.option.value];
      commitValues(next);
      if (shouldCloseOnSelect) {
        setOpen(false);
        triggerRef.current?.focus();
      }
      return;
    }
    commitValue(row.option);
    if (shouldCloseOnSelect) {
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (disabled) return;

    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setOpen(true);
        const first = findNextEnabledRowIndex(rows, -1, 1);
        setHighlightedIndex(first);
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
    } else if (event.key === 'Enter') {
      if (highlightedIndex >= 0 && rows[highlightedIndex]) {
        event.preventDefault();
        handleSelectRow(rows[highlightedIndex]);
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      event.nativeEvent.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === 'Backspace' && multiple && currentValues.length > 0 && event.target === triggerRef.current) {
      event.preventDefault();
      commitValues(currentValues.slice(0, -1));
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
        className={getInputControlClasses('bw-select-field__control')}
        data-invalid={isInvalid ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        data-open={open ? 'true' : undefined}
        data-multiple={multiple ? 'true' : undefined}
        data-auto-grow={multiple && autoGrow ? 'true' : undefined}
        onClick={handleToggle}
        onBlur={handleFocusLeave}
      >
        {prefix != null && prefix !== false && (
          <span className="bw-input-field__prefix">{prefix}</span>
        )}

        {multiple ? (
          <div
            ref={triggerRef as RefObject<HTMLDivElement>}
            id={ids.inputId}
            role="combobox"
            tabIndex={disabled ? -1 : 0}
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-disabled={disabled || undefined}
            aria-invalid={isInvalid || undefined}
            aria-describedby={ids.describedBy}
            className="bw-select-field__trigger bw-select-field__trigger--multiple"
            onKeyDown={handleKeyDown}
          >
            {selectedOptions.length > 0 ? (
              <div className="bw-select-field__chips">
                {visibleChips.map((opt) => (
                  <Chip
                    key={String(opt.value)}
                    size={size === 'lg' ? 'md' : 'sm'}
                    color={chipColor}
                    variant="soft"
                    shape="rounded"
                    disabled={disabled}
                    onRemove={
                      disabled ? undefined : () => handleRemoveChip(opt.value)
                    }
                    removeLabel={resolvedLabels.removeOption.replace('{label}', opt.label)}
                  >
                    {opt.label}
                  </Chip>
                ))}
                {overflowChipCount > 0 && (
                  <Chip
                    size={size === 'lg' ? 'md' : 'sm'}
                    color="neutral"
                    variant="soft"
                    shape="rounded"
                  >
                    +{overflowChipCount}
                  </Chip>
                )}
              </div>
            ) : (
              <span className="bw-select-field__value bw-select-field__placeholder">
                {resolvedPlaceholder}
              </span>
            )}
          </div>
        ) : (
          <button
            ref={triggerRef as RefObject<HTMLButtonElement>}
            id={ids.inputId}
            type="button"
            role="combobox"
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-invalid={isInvalid || undefined}
            aria-describedby={ids.describedBy}
            disabled={disabled}
            className="bw-select-field__trigger"
            onKeyDown={handleKeyDown}
          >
            <span
              className={
                selectedOption
                  ? 'bw-select-field__value'
                  : 'bw-select-field__value bw-select-field__placeholder'
              }
            >
              {selectedOption ? selectedOption.label : resolvedPlaceholder}
            </span>
          </button>
        )}

        <span className="bw-select-field__actions">
          {clearable && hasSelection && !disabled && (
            <CloseButton
              size="sm"
              label={resolvedLabels.clearSelection}
              onClick={handleClear}
            />
          )}
          <span className="bw-select-field__chevron" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </span>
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
        onOpenChange={handleOverlayOpenChange}
        anchor={controlRef}
        placement="bottom-start"
        offset={4}
        matchAnchorWidth
        layer="dropdown"
        backdrop="none"
        restoreFocus={false}
      >
        <div
          ref={dropdownRef}
          className="bw-select-dropdown"
          onKeyDown={handleKeyDown}
          onBlur={handleFocusLeave}
          onPointerDown={handleDropdownPointerDown}
        >
          <Card variant="dropdown" padding="none">
            {searchable && (
              <div className="bw-select-dropdown__search">
                <InputField
                  size="sm"
                  placeholder={resolvedSearchPlaceholder}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoFocus
                />
              </div>
            )}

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
                emptyContent={<div className="bw-select-dropdown__empty">{resolvedEmptyText}</div>}
                renderItem={(row, index) => {
                  if (row.kind === 'group') {
                    return <ListStickyHeader fill>{row.label}</ListStickyHeader>;
                  }
                  const isSelected = multiple
                    ? currentValues.includes(row.option.value)
                    : row.option.value === currentValue;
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
