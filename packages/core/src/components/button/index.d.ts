import type { BiWorkSize } from '../../types/index.js';
export type ButtonVariant = 'secondary' | 'primary' | 'ghost' | 'link' | 'danger' | 'danger-outline';
export type ButtonType = 'button' | 'submit' | 'reset';
export interface ButtonBaseProps {
    variant?: ButtonVariant;
    size?: BiWorkSize;
    iconOnly?: boolean;
    loading?: boolean;
    disabled?: boolean;
    fullWidth?: boolean;
}
export declare function getButtonClasses(extraClass?: string): string;
export declare function getButtonDataAttributes(props: ButtonBaseProps): {
    readonly 'data-variant': ButtonVariant;
    readonly 'data-size': BiWorkSize;
    readonly 'data-icon-only': "true" | undefined;
    readonly 'data-loading': "true" | undefined;
    readonly 'data-disabled': "true" | undefined;
    readonly 'data-full-width': "true" | undefined;
};
