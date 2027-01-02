import {
  createContext,
  useContext,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from 'react';
import {
  getFieldErrorClasses,
  getFieldGroupClasses,
  getFieldLabelClasses,
  getFieldsetClasses,
  getFieldTipClasses,
  getFormClasses,
  type BiWorkSize,
  type FieldGroupOrientation,
  type FieldsetLegendPosition,
  type FieldsetVariant,
  type FieldTipTone,
  type FormLayout,
  type FormSpacing,
} from '@biwork/core';
import { Tooltip } from '../tooltip/index.js';

interface FormContextValue {
  layout: FormLayout;
  disabled: boolean;
  labelWidth?: string;
}

const FormContext = createContext<FormContextValue | null>(null);

/* ===== Form ===== */
export interface FormProps extends Omit<ComponentPropsWithRef<'form'>, 'onSubmit'> {
  layout?: FormLayout;
  spacing?: FormSpacing;
  /** Label column width when `layout="horizontal"` (e.g. `"11rem"` or `"180px"`). */
  labelWidth?: string;
  disabled?: boolean;
  /** Prevents native browser submit reload before invoking `onSubmit` (default `true`). */
  preventDefault?: boolean;
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  children?: ReactNode;
}

export function Form({
  layout = 'vertical',
  spacing = 'md',
  labelWidth,
  disabled = false,
  noValidate = true,
  preventDefault = true,
  onSubmit,
  className,
  style,
  children,
  ...rest
}: FormProps) {
  const mergedStyle: CSSProperties | undefined = labelWidth
    ? ({ ...style, '--bw-form-label-width': labelWidth } as CSSProperties)
    : style;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (preventDefault) event.preventDefault();
    onSubmit?.(event);
  };

  return (
    <FormContext.Provider value={{ layout, disabled, labelWidth }}>
      <form
        {...rest}
        noValidate={noValidate}
        className={getFormClasses(className)}
        style={mergedStyle}
        data-layout={layout}
        data-spacing={spacing}
        onSubmit={handleSubmit}
      >
        {children}
      </form>
    </FormContext.Provider>
  );
}

/* ===== Fieldset ===== */
export interface FieldsetProps extends ComponentPropsWithRef<'fieldset'> {
  legend?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  /** Trailing header actions/badges rendered at the end of the legend row. */
  end?: ReactNode;
  variant?: FieldsetVariant;
  legendPosition?: FieldsetLegendPosition;
  collapsible?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

export function Fieldset({
  legend,
  description,
  icon,
  end,
  variant = 'plain',
  legendPosition = 'inside',
  collapsible = false,
  open,
  defaultOpen = true,
  onOpenChange,
  disabled,
  className,
  children,
  ...rest
}: FieldsetProps) {
  const formCtx = useContext(FormContext);
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isControlled = open !== undefined;
  const isOpen = collapsible ? (isControlled ? open : internalOpen) : true;
  const isDisabled = Boolean(disabled ?? formCtx?.disabled);

  const toggle = () => {
    if (!collapsible) return;
    const next = !isOpen;
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const hasHeader = legend != null || description != null || icon != null || end != null;

  return (
    <fieldset
      {...rest}
      disabled={isDisabled}
      className={getFieldsetClasses(className)}
      data-variant={variant}
      data-legend-position={legendPosition !== 'inside' ? legendPosition : undefined}
    >
      {hasHeader && (
        <legend
          className="bw-fieldset__legend"
          data-collapsible={collapsible ? 'true' : undefined}
          onClick={collapsible ? toggle : undefined}
        >
          {collapsible && (
            <span
              className="bw-fieldset__chevron"
              data-open={isOpen ? 'true' : 'false'}
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          )}
          {icon != null && icon !== false && <span className="bw-fieldset__icon">{icon}</span>}
          <span className="bw-fieldset__title-wrap">
            {legend != null && legend !== false && <span>{legend}</span>}
            {description != null && description !== false && (
              <p className="bw-fieldset__description">{description}</p>
            )}
          </span>
          {end != null && end !== false && (
            <span
              className="bw-fieldset__end"
              onClick={(e) => {
                if (collapsible) e.stopPropagation();
              }}
            >
              {end}
            </span>
          )}
        </legend>
      )}

      {collapsible ? (
        <div className="bw-fieldset__collapse" data-open={isOpen ? 'true' : 'false'}>
          <div className="bw-fieldset__collapse-inner">
            <div className="bw-fieldset__body">{children}</div>
          </div>
        </div>
      ) : (
        <div className="bw-fieldset__body">{children}</div>
      )}
    </fieldset>
  );
}

/* ===== FieldGroup ===== */
export interface FieldGroupProps extends ComponentPropsWithRef<'div'> {
  orientation?: FieldGroupOrientation;
  /** Column count when `orientation="grid"` (`2 | 3 | 4`). */
  columns?: 2 | 3 | 4;
  gap?: FormSpacing;
  /** Marks a vertical group to align as label | control row inside `<Form layout="horizontal">`. */
  row?: boolean;
  children?: ReactNode;
}

export function FieldGroup({
  orientation = 'vertical',
  columns,
  gap,
  row = false,
  className,
  children,
  ...rest
}: FieldGroupProps) {
  const formCtx = useContext(FormContext);
  const isRow = row || (orientation === 'vertical' && formCtx?.layout === 'horizontal');

  return (
    <div
      {...rest}
      className={getFieldGroupClasses(className)}
      data-orientation={orientation}
      data-columns={orientation === 'grid' && columns ? String(columns) : undefined}
      data-gap={gap}
      data-row={isRow ? 'true' : undefined}
    >
      {children}
    </div>
  );
}

/* ===== FieldLabel ===== */
export interface FieldLabelProps extends ComponentPropsWithRef<'label'> {
  required?: boolean;
  optional?: boolean;
  optionalText?: string;
  size?: BiWorkSize;
  icon?: ReactNode;
  tooltip?: ReactNode;
  disabled?: boolean;
  invalid?: boolean;
  children?: ReactNode;
}

export function FieldLabel({
  required = false,
  optional = false,
  optionalText = 'optional',
  size = 'md',
  icon,
  tooltip,
  disabled = false,
  invalid = false,
  className,
  children,
  ...rest
}: FieldLabelProps) {
  return (
    <label
      {...rest}
      className={getFieldLabelClasses(className)}
      data-size={size}
      data-disabled={disabled ? 'true' : undefined}
      data-invalid={invalid ? 'true' : undefined}
    >
      {icon != null && icon !== false && (
        <span className="bw-field-label__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span>{children}</span>
      {required && (
        <span className="bw-field-label__required" aria-hidden="true">
          *
        </span>
      )}
      {optional && !required && (
        <span className="bw-field-label__optional">{optionalText}</span>
      )}
      {tooltip != null && tooltip !== false && (
        <Tooltip content={tooltip}>
          <span className="bw-field-label__tooltip" tabIndex={0} aria-label="Help">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 11v5M12 8h.01" strokeLinecap="round" />
            </svg>
          </span>
        </Tooltip>
      )}
    </label>
  );
}

/* ===== FieldTip ===== */
export interface FieldTipProps extends ComponentPropsWithRef<'p'> {
  tone?: FieldTipTone;
  showIcon?: boolean;
  children?: ReactNode;
}

export function FieldTip({
  tone = 'muted',
  showIcon = false,
  className,
  children,
  ...rest
}: FieldTipProps) {
  if (children == null || children === false) return null;

  return (
    <p {...rest} className={getFieldTipClasses(className)} data-tone={tone}>
      {showIcon && (
        <span className="bw-field-tip__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5M12 8h.01" strokeLinecap="round" />
          </svg>
        </span>
      )}
      <span>{children}</span>
    </p>
  );
}

/* ===== FieldError ===== */
export interface FieldErrorProps extends ComponentPropsWithRef<'div'> {
  /** Multiple validation messages rendered as a clean bulleted list. */
  errors?: ReadonlyArray<string>;
  showIcon?: boolean;
  children?: ReactNode;
}

export function FieldError({
  errors,
  showIcon = true,
  className,
  children,
  ...rest
}: FieldErrorProps) {
  const hasList = errors && errors.length > 0;
  const hasChild = children != null && children !== false;
  if (!hasList && !hasChild) return null;

  return (
    <div {...rest} role="alert" className={getFieldErrorClasses(className)}>
      {showIcon && (
        <span className="bw-field-error__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4.5M12 16h.01" strokeLinecap="round" />
          </svg>
        </span>
      )}
      {hasList ? (
        errors.length === 1 ? (
          <span>{errors[0]}</span>
        ) : (
          <ul className="bw-field-error__list">
            {errors.map((err, idx) => (
              <li key={`${err}-${idx}`}>{err}</li>
            ))}
          </ul>
        )
      ) : (
        <span>{children}</span>
      )}
    </div>
  );
}
