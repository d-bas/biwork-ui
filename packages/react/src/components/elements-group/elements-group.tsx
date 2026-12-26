import type { ComponentPropsWithRef, ReactNode } from 'react';
import {
  getElementsGroupClasses,
  getElementsGroupDataAttributes,
  type ElementsGroupBaseProps,
} from '@biwork/core';

export interface ElementsGroupProps
  extends Omit<ComponentPropsWithRef<'div'>, 'children'>,
    ElementsGroupBaseProps {
  children?: ReactNode;
}

export function ElementsGroup({
  orientation = 'horizontal',
  fullWidth = false,
  className,
  role = 'group',
  children,
  ...rest
}: ElementsGroupProps) {
  return (
    <div
      {...rest}
      role={role}
      className={getElementsGroupClasses(className)}
      {...getElementsGroupDataAttributes({ orientation, fullWidth })}
    >
      {children}
    </div>
  );
}
