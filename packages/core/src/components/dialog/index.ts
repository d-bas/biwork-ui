import { cn } from '../../utils/index.js';

export type DialogSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';
export type DialogRole = 'dialog' | 'alertdialog';

export function getDialogClasses(extraClass?: string): string {
  return cn('bw-dialog', extraClass);
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not(:disabled)',
  'input:not(:disabled):not([type="hidden"])',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(', ');

/** Returns visible, keyboard-focusable elements inside a container. */
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const candidates = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  return candidates.filter((el) => {
    if (el.getAttribute('aria-hidden') === 'true') return false;
    const style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden';
  });
}

/**
 * Traps Tab / Shift+Tab keyboard focus inside a modal dialog container.
 */
export function trapFocusOnTab(event: KeyboardEvent, container: HTMLElement): void {
  if (event.key !== 'Tab') return;

  const focusable = getFocusableElements(container);
  if (focusable.length === 0) {
    event.preventDefault();
    container.focus();
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement as HTMLElement | null;

  if (event.shiftKey) {
    if (!active || active === first || !container.contains(active)) {
      event.preventDefault();
      last.focus();
    }
  } else if (!active || active === last || !container.contains(active)) {
    event.preventDefault();
    first.focus();
  }
}

/** Moves initial focus to `[data-autofocus]` if present, otherwise to the dialog container. */
export function focusInitialDialogElement(container: HTMLElement): void {
  const autoFocusTarget = container.querySelector<HTMLElement>('[data-autofocus]');
  if (autoFocusTarget) {
    autoFocusTarget.focus();
    return;
  }
  container.focus({ preventScroll: true });
}
