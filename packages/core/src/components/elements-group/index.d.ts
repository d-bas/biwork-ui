export type ElementsGroupOrientation = 'horizontal' | 'vertical';
export interface ElementsGroupBaseProps {
    orientation?: ElementsGroupOrientation;
    fullWidth?: boolean;
}
export declare function getElementsGroupClasses(extraClass?: string): string;
export declare function getElementsGroupDataAttributes(props: ElementsGroupBaseProps): {
    readonly 'data-orientation': ElementsGroupOrientation;
    readonly 'data-full-width': "true" | undefined;
};
