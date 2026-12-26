import { cn } from '../../utils/index.js';

export type AccordionVariant = 'card' | 'bordered' | 'plain';
export type AccordionChevronPosition = 'left' | 'right';
export type AccordionValue = string | string[] | null;

export function getAccordionClasses(extraClass?: string): string {
  return cn('bw-accordion', extraClass);
}

export function getAccordionItemClasses(extraClass?: string): string {
  return cn('bw-accordion-item', extraClass);
}

export function isAccordionItemExpanded(current: AccordionValue | undefined, value: string): boolean {
  if (current == null) return false;
  return Array.isArray(current) ? current.includes(value) : current === value;
}

export function nextAccordionValue(
  current: AccordionValue | undefined,
  value: string,
  multiple: boolean,
  collapsible = true,
): AccordionValue {
  if (multiple) {
    const list = Array.isArray(current)
      ? [...current]
      : typeof current === 'string'
        ? [current]
        : [];
    const idx = list.indexOf(value);
    if (idx >= 0) {
      if (list.length === 1 && !collapsible) return list;
      list.splice(idx, 1);
      return list;
    }
    list.push(value);
    return list;
  }

  if (current === value) {
    return collapsible ? null : value;
  }
  return value;
}
