import {
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  cn,
  getCardClasses,
  getCardDataAttributes,
  shouldIgnoreCardInteraction,
  type CardBaseProps,
  type CardFooterAlign,
} from '@biwork/core';
import { CloseButton } from '../close-button/index.js';

export interface CardProps
  extends Omit<ComponentPropsWithRef<'div'>, 'children'>,
    CardBaseProps {
  /** Uncontrolled initial selection state when `selectable` is true. */
  defaultSelected?: boolean;
  /** Called when a selectable card toggles its selection state. */
  onSelectedChange?: (selected: boolean) => void;
  children?: ReactNode;
}

export function Card({
  variant = 'default',
  clickable = false,
  selectable = false,
  selected,
  defaultSelected = false,
  disabled = false,
  bordered = true,
  scrollable = false,
  state,
  padding,
  elevation = 'sm',
  onSelectedChange,
  onClick,
  onKeyDown,
  className,
  tabIndex,
  role,
  'aria-pressed': ariaPressed,
  'aria-disabled': ariaDisabled,
  children,
  ...rest
}: CardProps) {
  const [internalSelected, setInternalSelected] = useState(defaultSelected);
  const isControlled = selected !== undefined;
  const isSelected = isControlled ? selected : internalSelected;
  const isInteractive = clickable || selectable;

  const activateCard = () => {
    if (disabled || !selectable) return;
    const next = !isSelected;
    if (!isControlled) {
      setInternalSelected(next);
    }
    onSelectedChange?.(next);
  };

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    if (!isInteractive) {
      onClick?.(event);
      return;
    }
    if (shouldIgnoreCardInteraction(event.target, event.currentTarget)) {
      return;
    }
    onClick?.(event);
    if (!event.defaultPrevented) {
      activateCard();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (disabled || !isInteractive || event.defaultPrevented) return;
    if (event.target !== event.currentTarget) return;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.currentTarget.click();
    }
  };

  return (
    <div
      {...rest}
      role={role}
      tabIndex={tabIndex ?? (isInteractive && !disabled ? 0 : undefined)}
      aria-disabled={disabled ? true : ariaDisabled}
      aria-pressed={role === 'button' && selectable ? isSelected : ariaPressed}
      className={getCardClasses(className)}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      {...getCardDataAttributes({
        variant,
        clickable,
        selectable,
        selected: selectable ? isSelected : selected,
        disabled,
        bordered,
        scrollable,
        state,
        padding,
        elevation,
      })}
    >
      {children}
    </div>
  );
}

export interface CardHeaderProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Element rendered before the title/content (icon, button, avatar, custom container). */
  start?: ReactNode;
  /** Element rendered after the title/content (icon, buttons, toggle, badges, custom container). */
  end?: ReactNode;
  /** Optional muted subtitle below the main title/content. */
  subtitle?: ReactNode;
  /** Optional id for the title element (for linking `aria-labelledby` on modal dialogs). */
  titleId?: string;
  /** Shows a subtle divider below the header (default `true`). */
  divider?: boolean;
  /** Renders a close button (useful for modal dialogs and popovers). */
  closable?: boolean;
  /** Accessible label for the close button (default `"Close"`). */
  closeLabel?: string;
  /** Called when the built-in close button is clicked. */
  onClose?: () => void;
  /** Main title or arbitrary custom content. */
  children?: ReactNode;
}

export function CardHeader({
  start,
  end,
  subtitle,
  titleId,
  divider = true,
  closable = false,
  closeLabel = 'Close',
  onClose,
  className,
  children,
  ...rest
}: CardHeaderProps) {
  return (
    <div
      {...rest}
      className={cn('bw-card__header', className)}
      data-divider={divider ? 'true' : undefined}
    >
      {start != null && start !== false && (
        <div className="bw-card__header-start">{start}</div>
      )}
      <div className="bw-card__header-content">
        {children != null && children !== false && (
          <div id={titleId} className="bw-card__title">
            {children}
          </div>
        )}
        {subtitle != null && subtitle !== false && (
          <p className="bw-card__subtitle">{subtitle}</p>
        )}
      </div>
      {(end != null && end !== false) || closable ? (
        <div className="bw-card__header-end">
          {end}
          {closable && (
            <CloseButton
              className="bw-card__close"
              size="md"
              label={closeLabel}
              onClick={onClose}
            />
          )}
        </div>
      ) : null}
    </div>
  );
}

export interface CardBodyProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  children?: ReactNode;
}

export function CardBody({ className, children, ...rest }: CardBodyProps) {
  return (
    <div {...rest} className={cn('bw-card__body', className)}>
      {children}
    </div>
  );
}

export interface CardFooterProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Horizontal alignment of footer actions (default `"between"`). */
  align?: CardFooterAlign;
  /** Shows a subtle divider above the footer (default `true`). */
  divider?: boolean;
  /** Uses a slightly tinted subtle background for the footer bar. */
  subtle?: boolean;
  children?: ReactNode;
}

export function CardFooter({
  align = 'between',
  divider = true,
  subtle = false,
  className,
  children,
  ...rest
}: CardFooterProps) {
  return (
    <div
      {...rest}
      className={cn('bw-card__footer', className)}
      data-align={align}
      data-divider={divider ? 'true' : undefined}
      data-subtle={subtle ? 'true' : undefined}
    >
      {children}
    </div>
  );
}
