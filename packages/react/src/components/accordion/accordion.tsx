import {
  createContext,
  useContext,
  useId,
  useState,
  type ComponentPropsWithRef,
  type ReactNode,
} from 'react';
import {
  getAccordionClasses,
  getAccordionItemClasses,
  isAccordionItemExpanded,
  nextAccordionValue,
  type AccordionChevronPosition,
  type AccordionValue,
  type AccordionVariant,
  type BiWorkSize,
} from '@biwork/core';

interface AccordionContextValue {
  value: AccordionValue;
  chevronPosition: AccordionChevronPosition;
  disabled: boolean;
  toggle: (itemValue: string) => void;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);

export interface AccordionProps extends Omit<ComponentPropsWithRef<'div'>, 'onChange' | 'defaultValue'> {
  variant?: AccordionVariant;
  size?: BiWorkSize;
  /** Allows multiple sections open at once (default `false`). */
  multiple?: boolean;
  /** Allows collapsing the last open section (default `true`). */
  collapsible?: boolean;
  /** Chevron placement (`"left"` matches concept, `"right"` is classic). */
  chevronPosition?: AccordionChevronPosition;
  /** Controlled expanded item value(s). */
  value?: AccordionValue;
  /** Uncontrolled initial expanded item value(s). */
  defaultValue?: AccordionValue;
  onChange?: (value: AccordionValue) => void;
  disabled?: boolean;
}

export function Accordion({
  variant = 'card',
  size = 'md',
  multiple = false,
  collapsible = true,
  chevronPosition = 'left',
  value,
  defaultValue = null,
  onChange,
  disabled = false,
  className,
  children,
  ...rest
}: AccordionProps) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<AccordionValue>(defaultValue);
  const currentValue = isControlled ? value : internalValue;

  const toggle = (itemValue: string) => {
    const next = nextAccordionValue(currentValue, itemValue, multiple, collapsible);
    if (!isControlled) setInternalValue(next);
    onChange?.(next);
  };

  return (
    <AccordionContext.Provider value={{ value: currentValue, chevronPosition, disabled, toggle }}>
      <div
        {...rest}
        className={getAccordionClasses(className)}
        data-variant={variant}
        data-size={size}
      >
        {children}
      </div>
    </AccordionContext.Provider>
  );
}

export interface AccordionItemProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  /** Unique identifier used when inside an `<Accordion>`. */
  value?: string;
  /** Header title text or node. */
  title: ReactNode;
  /** Optional subtitle displayed below the title. */
  subtitle?: ReactNode;
  /** Leading header content (icon, badge, drag handle, etc.). */
  start?: ReactNode;
  /** Trailing header actions (buttons, badges — clicks do not toggle the item). */
  end?: ReactNode;
  /** Controlled expanded state (standalone mode). */
  expanded?: boolean;
  /** Uncontrolled initial expanded state (standalone mode). */
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  chevronPosition?: AccordionChevronPosition;
  disabled?: boolean;
}

export function AccordionItem({
  value,
  title,
  subtitle,
  start,
  end,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  chevronPosition,
  disabled = false,
  className,
  children,
  ...rest
}: AccordionItemProps) {
  const ctx = useContext(AccordionContext);
  const generatedId = useId();
  const triggerId = `${generatedId}-trigger`;
  const panelId = `${generatedId}-panel`;

  const inGroup = ctx !== null && value !== undefined;
  const isControlled = expanded !== undefined;
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);

  const isExpanded = inGroup
    ? isAccordionItemExpanded(ctx.value, value)
    : isControlled
      ? expanded
      : internalExpanded;

  const isDisabled = disabled || Boolean(ctx?.disabled);
  const resolvedChevron = chevronPosition ?? ctx?.chevronPosition ?? 'left';

  const handleToggle = () => {
    if (isDisabled) return;
    if (inGroup) {
      ctx.toggle(value);
      return;
    }
    const next = !isExpanded;
    if (!isControlled) setInternalExpanded(next);
    onExpandedChange?.(next);
  };

  const chevron = (
    <span
      className="bw-accordion-item__chevron"
      data-position={resolvedChevron}
      data-expanded={isExpanded ? 'true' : undefined}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );

  return (
    <div
      {...rest}
      className={getAccordionItemClasses(className)}
      data-expanded={isExpanded ? 'true' : undefined}
      data-disabled={isDisabled ? 'true' : undefined}
    >
      <div
        className="bw-accordion-item__header"
        data-expanded={isExpanded ? 'true' : undefined}
        data-disabled={isDisabled ? 'true' : undefined}
      >
        <button
          id={triggerId}
          type="button"
          className="bw-accordion-item__trigger"
          aria-expanded={isExpanded}
          aria-controls={panelId}
          disabled={isDisabled}
          onClick={handleToggle}
        >
          {resolvedChevron === 'left' && chevron}
          {start != null && start !== false && (
            <span className="bw-accordion-item__start">{start}</span>
          )}
          <span className="bw-accordion-item__titles">
            <span className="bw-accordion-item__title">{title}</span>
            {subtitle != null && subtitle !== false && (
              <span className="bw-accordion-item__subtitle">{subtitle}</span>
            )}
          </span>
          {resolvedChevron === 'right' && chevron}
        </button>

        {end != null && end !== false && (
          <span
            className="bw-accordion-item__end"
            onClick={(e) => e.stopPropagation()}
          >
            {end}
          </span>
        )}
      </div>

      <div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        className="bw-accordion-item__panel"
        data-expanded={isExpanded ? 'true' : undefined}
        aria-hidden={!isExpanded}
      >
        <div className="bw-accordion-item__panel-inner">
          <div className="bw-accordion-item__content">{children}</div>
        </div>
      </div>
    </div>
  );
}
