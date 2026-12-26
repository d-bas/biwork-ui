import type { BiWorkSize } from '../../types/index.js';
export type InputFieldType = 'text' | 'email' | 'password' | 'number' | 'search' | 'url' | 'tel';
export interface InputFieldBaseProps {
    size?: BiWorkSize;
    invalid?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    fullWidth?: boolean;
}
export interface InputFieldIds {
    inputId: string;
    helperId: string;
    errorId: string;
    describedBy?: string;
}
export declare function getInputFieldClasses(extraClass?: string): string;
export declare function getInputControlClasses(extraClass?: string): string;
export declare function getInputFieldDescribedBy(baseId: string, options: {
    hasHelper?: boolean;
    hasError?: boolean;
}): InputFieldIds;
