import { cn } from '../../utils/index.js';
import type { InputFieldBaseProps } from '../input-field/index.js';

export interface PasswordFieldBaseProps extends InputFieldBaseProps {
  /** Controlled password visibility state. */
  visible?: boolean;
  /** Uncontrolled initial password visibility state. */
  defaultVisible?: boolean;
  /** Accessible label for the toggle button when password is hidden. */
  showPasswordLabel?: string;
  /** Accessible label for the toggle button when password is visible. */
  hidePasswordLabel?: string;
}

export const DEFAULT_SHOW_PASSWORD_LABEL = 'Show password';
export const DEFAULT_HIDE_PASSWORD_LABEL = 'Hide password';

export function getPasswordFieldClasses(extraClass?: string): string {
  return cn('bw-password-field', extraClass);
}

export function getPasswordToggleClasses(extraClass?: string): string {
  return cn('bw-password-field__toggle', extraClass);
}

export function getPasswordInputType(visible: boolean): 'text' | 'password' {
  return visible ? 'text' : 'password';
}

export function getPasswordToggleLabel(
  visible: boolean,
  labels?: { show?: string; hide?: string },
): string {
  if (visible) {
    return labels?.hide ?? DEFAULT_HIDE_PASSWORD_LABEL;
  }
  return labels?.show ?? DEFAULT_SHOW_PASSWORD_LABEL;
}
