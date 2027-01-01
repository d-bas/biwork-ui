import {
  Children,
  type ComponentPropsWithRef,
  type ElementType,
  isValidElement,
  type ReactNode,
} from 'react';
import {
  getTextClasses,
  resolveTextDirection,
  type TextDirection,
  type TextElement,
} from '@biwork/core';

export interface TextProps extends Omit<ComponentPropsWithRef<'span'>, 'dir'> {
  /** HTML element to render. Defaults to `'span'`. */
  as?: TextElement;
  /** Writing direction override. Defaults to `'auto'`, which detects RTL/LTR from content. */
  dir?: TextDirection;
  /** Explicit text string used for direction detection when children contain complex nodes. */
  text?: string;
  /** Renders as a block element with logical `text-align: start`. */
  block?: boolean;
  /** Truncates overflowing single-line text with an ellipsis. */
  truncate?: boolean;
  children?: ReactNode;
}

function extractText(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) {
    return node.map(extractText).join(' ');
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  let collected = '';
  Children.forEach(node, (child) => {
    if (child != null && typeof child !== 'boolean') {
      collected += ` ${extractText(child)}`;
    }
  });
  return collected.trim();
}

export function Text({
  as = 'span',
  dir = 'auto',
  text,
  block = false,
  truncate = false,
  className,
  children,
  ...rest
}: TextProps) {
  const Component = as as ElementType;
  const sample = text ?? extractText(children);
  const resolvedDir = resolveTextDirection(dir, sample);

  return (
    <Component
      {...rest}
      className={getTextClasses(className)}
      dir={resolvedDir}
      data-block={block ? 'true' : undefined}
      data-truncate={truncate ? 'true' : undefined}
    >
      {children}
    </Component>
  );
}
