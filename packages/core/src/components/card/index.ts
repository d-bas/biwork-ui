import { cn } from '../../utils/index.js';

export type CardPadding = 'none' | 'sm' | 'md' | 'lg';
export type CardElevation = 'none' | 'sm' | 'md';
export type CardVariant = 'default' | 'dialog' | 'popover' | 'dropdown' | 'menu';
export type CardState = 'open' | 'closed';
export type CardFooterAlign = 'start' | 'center' | 'end' | 'between';

export interface CardBaseProps {
  /** Surface preset tailored for standalone cards or Overlay containers. */
  variant?: CardVariant;
  clickable?: boolean;
  selectable?: boolean;
  selected?: boolean;
  disabled?: boolean;
  /** Shows outer hairline border (default `true`). */
  bordered?: boolean;
  /** Pins Header/Footer and makes Body vertically scrollable with contained overscroll. */
  scrollable?: boolean;
  /** Optional open/closed transition state hook for Overlay consumers. */
  state?: CardState;
  padding?: CardPadding;
  elevation?: CardElevation;
}

const INTERACTIVE_DESCENDANT_SELECTOR =
  'button, a, input, select, textarea, label, [role="button"], [role="switch"], [role="checkbox"], [data-bw-card-stop]';

export function getCardClasses(extraClass?: string): string {
  return cn('bw-card', extraClass);
}

export function getCardDataAttributes(props: CardBaseProps) {
  const variant = props.variant ?? 'default';
  const defaultPadding: CardPadding =
    variant === 'menu' ? 'none' : variant === 'popover' || variant === 'dropdown' ? 'sm' : 'md';
  return {
    'data-variant': variant,
    'data-clickable': props.clickable ? 'true' : undefined,
    'data-selectable': props.selectable ? 'true' : undefined,
    'data-selected': props.selected ? 'true' : undefined,
    'data-disabled': props.disabled ? 'true' : undefined,
    'data-bordered': props.bordered === false ? 'false' : undefined,
    'data-scrollable': props.scrollable ? 'true' : undefined,
    'data-state': props.state,
    'data-padding': props.padding ?? defaultPadding,
    'data-elevation': variant === 'default' ? (props.elevation ?? 'sm') : undefined,
  } as const;
}

/**
 * Prevents clicks on nested buttons, links, inputs, etc. inside CardHeader /
 * CardBody / CardFooter from triggering card click or selection toggles.
 */
export function shouldIgnoreCardInteraction(
  target: EventTarget | null,
  currentTarget: EventTarget | null,
): boolean {
  if (!target || !(target instanceof Element) || !currentTarget || !(currentTarget instanceof Element)) {
    return false;
  }
  if (target === currentTarget) {
    return false;
  }
  const interactive = target.closest(INTERACTIVE_DESCENDANT_SELECTOR);
  return Boolean(interactive && interactive !== currentTarget && currentTarget.contains(interactive));
}
